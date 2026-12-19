import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { timingSafeEqual } from "node:crypto";
import { getDatabase } from "../config/db.js";

const router = express.Router();

const ROLE_MAP = {
  student: "Student",
  faculty: "Faculty",
  admin: "College Admin",
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function fail(status, message) {
  const error = new Error(message);
  error.httpStatus = status;
  return error;
}

function matchesAuthorizationCode(provided, expected) {
  if (!provided || !expected) return false;

  const left = Buffer.from(provided, "utf8");
  const right = Buffer.from(expected, "utf8");

  return (
    left.length === right.length &&
    timingSafeEqual(left, right)
  );
}

// ==========================================
// ADMIN AUTHENTICATION MIDDLEWARE
// ==========================================

async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const match = /^Bearer\s+(.+)$/i.exec(header);

    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Please sign in as an administrator.",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(503).json({
        success: false,
        message: "Backend authentication is not configured.",
      });
    }

    let payload;

    try {
      payload = jwt.verify(
        match[1],
        process.env.JWT_SECRET,
        {
          algorithms: ["HS256"],
        }
      );
    } catch {
      return res.status(401).json({
        success: false,
        message: "Your login session is invalid or expired.",
      });
    }

    const userId = Number(payload.userId);

    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(401).json({
        success: false,
        message: "Invalid administrator session.",
      });
    }

    const db = await getDatabase();

    const admin = await db.get(
      `
      SELECT
        u.user_id,
        u.is_active,
        r.role_name

      FROM users u

      JOIN roles r
        ON r.role_id = u.role_id

      WHERE u.user_id = ?

      LIMIT 1
      `,
      [userId]
    );

    if (
      !admin ||
      Number(admin.is_active) !== 1 ||
      !["Super Admin", "College Admin"].includes(
        admin.role_name
      ) ||
      payload.role !== admin.role_name
    ) {
      return res.status(403).json({
        success: false,
        message: "Administrator access is required.",
      });
    }

    req.adminUserId = admin.user_id;

    next();
  } catch (error) {
    console.error("Admin Authorization Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify administrator access.",
    });
  }
}


// ==========================================
// ONE-TIME COLLEGE ADMIN PASSWORD RESET
// POST /api/auth/reset-admin-password
// ==========================================

router.post("/reset-admin-password", async (req, res) => {
  try {
    const resetCode = clean(req.body?.resetCode);
    const email = clean(req.body?.email).toLowerCase();
    const newPassword = req.body?.newPassword;
    const expectedCode = process.env.ADMIN_PASSWORD_RESET_CODE;

    if (
      !expectedCode ||
      !matchesAuthorizationCode(resetCode, expectedCode)
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid recovery authorization code.",
      });
    }

    if (
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password (8–128 characters) are required.",
      });
    }

    const db = await getDatabase();

    const admin = await db.get(
      `
      SELECT u.user_id
      FROM users u
      JOIN roles r ON r.role_id = u.role_id
      WHERE LOWER(u.email) = LOWER(?)
        AND r.role_name = 'College Admin'
        AND u.is_active = 1
      LIMIT 1
      `,
      [email]
    );

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Active College Admin account not found.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    const result = await db.run(
      `
      UPDATE users
      SET password_hash = ?
      WHERE user_id = ?
      `,
      [passwordHash, admin.user_id]
    );

    if (result.changes !== 1) {
      return res.status(500).json({
        success: false,
        message: "Password could not be updated.",
      });
    }

    return res.json({
      success: true,
      message: "College Admin password reset successfully.",
    });

  } catch (error) {
    console.error("Admin Password Reset Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not reset administrator password.",
    });
  }
});
// ==========================================
// 1. ACCOUNT REGISTRATION
// POST /api/auth/register
// ==========================================

router.post("/register", async (req, res) => {
  let db;
  let transactionStarted = false;

  try {
    const role = ROLE_MAP[
      clean(req.body?.role).toLowerCase()
    ];

    const fullName = clean(req.body?.fullName);

    const email = clean(
      req.body?.email
    ).toLowerCase();

    const institutionalId = clean(
      req.body?.institutionalId
    );

    const department = clean(req.body?.department);
    const designation = clean(req.body?.designation);
    const adminOffice = clean(req.body?.adminOffice);
    const authCode = clean(req.body?.authCode);

    const password = req.body?.password;
    const semester = Number(req.body?.semester);

    // Role validation
    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration role.",
      });
    }

    // Common fields validation
    if (
      fullName.length < 3 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !institutionalId ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Enter a valid full name, email, institutional ID and password (minimum 8 characters).",
      });
    }

    // Student validation
    if (
      role === "Student" &&
      (
        !department ||
        !Number.isInteger(semester) ||
        semester < 1 ||
        semester > 12
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Student department and valid semester are required.",
      });
    }

    // Faculty validation
    if (
      role === "Faculty" &&
      (!department || !designation)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Faculty department and designation are required.",
      });
    }

    // College Admin registration
    if (role === "College Admin") {
      if (!adminOffice) {
        return res.status(400).json({
          success: false,
          message: "Administrative office is required.",
        });
      }

      if (!process.env.ADMIN_REGISTRATION_CODE) {
        return res.status(503).json({
          success: false,
          message:
            "Administrator registration is not configured.",
        });
      }

      if (
        !matchesAuthorizationCode(
          authCode,
          process.env.ADMIN_REGISTRATION_CODE
        )
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Invalid institution authorization code.",
        });
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(
      password,
      12
    );

    db = await getDatabase();

    await db.exec("BEGIN IMMEDIATE");
    transactionStarted = true;

    // Check existing user
    const duplicateUser = await db.get(
      `
      SELECT user_id
      FROM users
      WHERE LOWER(email) = LOWER(?)
      LIMIT 1
      `,
      [email]
    );

    if (duplicateUser) {
      throw fail(
        409,
        "An account already exists with this email."
      );
    }

    // Check duplicate registration
    const duplicateRequest = await db.get(
      `
      SELECT request_id

      FROM registration_requests

      WHERE LOWER(email) = LOWER(?)

      OR (
        requested_role = ?
        AND LOWER(institutional_id) = LOWER(?)
        AND status IN ('pending', 'approved')
      )

      LIMIT 1
      `,
      [email, role, institutionalId]
    );

    if (duplicateRequest) {
      throw fail(
        409,
        "A registration already exists with this email or institutional ID."
      );
    }

    // Decide registration status
    const status =
      role === "College Admin"
        ? "approved"
        : "pending";

    // Save registration request
    const insertedRequest = await db.run(
      `
      INSERT INTO registration_requests (
        requested_role,
        full_name,
        email,
        institutional_id,
        department,
        semester,
        designation,
        admin_office,
        password_hash,
        status
      )

      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        role,
        fullName,
        email,
        institutionalId,
        department || null,
        role === "Student" ? semester : null,
        designation || null,
        adminOffice || null,
        passwordHash,
        status,
      ]
    );

    // Create authorized College Admin account
    if (role === "College Admin") {
      const adminRole = await db.get(
        `
        SELECT role_id
        FROM roles
        WHERE role_name = 'College Admin'
        LIMIT 1
        `
      );

      if (!adminRole) {
        throw new Error(
          "College Admin role is missing from SQLite."
        );
      }

      await db.run(
        `
        INSERT INTO users (
          role_id,
          full_name,
          email,
          password_hash,
          is_active
        )

        VALUES (?, ?, ?, ?, 1)
        `,
        [
          adminRole.role_id,
          fullName,
          email,
          passwordHash,
        ]
      );
    }

    await db.exec("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      status,
      requestId: insertedRequest.lastID,

      message:
        status === "approved"
          ? "Administrator account created. You may sign in."
          : "Registration submitted. Await administrator approval.",
    });
  } catch (error) {
    if (transactionStarted && db) {
      try {
        await db.exec("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Registration Rollback Error:",
          rollbackError
        );
      }
    }

    console.error("Registration Error:", error);

    if (error.httpStatus) {
      return res.status(error.httpStatus).json({
        success: false,
        message: error.message,
      });
    }

    if (
      String(error.code || "").startsWith(
        "SQLITE_CONSTRAINT"
      )
    ) {
      return res.status(409).json({
        success: false,
        message:
          "Registration conflicts with an existing account or request.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to complete registration.",
    });
  }
});

// ==========================================
// 2. ADMIN: VIEW REGISTRATION REQUESTS
// GET /api/auth/registration-requests
// ==========================================

router.get(
  "/registration-requests",
  requireAdmin,
  async (req, res) => {
    try {
      const status = clean(
        req.query.status || "pending"
      ).toLowerCase();

      if (
        ![
          "pending",
          "approved",
          "rejected",
          "all",
        ].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid registration status filter.",
        });
      }

      const db = await getDatabase();

      const sql = `
        SELECT
          request_id AS requestId,
          requested_role AS role,
          full_name AS fullName,
          email,
          institutional_id AS institutionalId,
          department,
          semester,
          designation,
          admin_office AS adminOffice,
          status,
          created_at AS createdAt,
          reviewed_at AS reviewedAt

        FROM registration_requests

        ${
          status === "all"
            ? ""
            : "WHERE status = ?"
        }

        ORDER BY created_at DESC, request_id DESC
      `;

      const requests =
        status === "all"
          ? await db.all(sql)
          : await db.all(sql, [status]);

      return res.json({
        success: true,
        count: requests.length,
        requests,
      });
    } catch (error) {
      console.error(
        "Registration List Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Could not load registration requests.",
      });
    }
  }
);

// ==========================================
// 3. ADMIN: APPROVE / REJECT REGISTRATION
// PATCH /api/auth/registration-requests/:id
// ==========================================

router.patch(
  "/registration-requests/:id",
  requireAdmin,
  async (req, res) => {
    const requestId = Number(req.params.id);

    const action = clean(
      req.body?.action
    ).toLowerCase();

    if (
      !Number.isInteger(requestId) ||
      requestId < 1
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid registration request ID.",
      });
    }

    if (
      !["approve", "reject"].includes(action)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Action must be approve or reject.",
      });
    }

    let db;
    let transactionStarted = false;
    let academicRecordLinked = false;

    try {
      db = await getDatabase();

      await db.exec("BEGIN IMMEDIATE");
      transactionStarted = true;

      // Find registration request
      const request = await db.get(
        `
        SELECT *
        FROM registration_requests
        WHERE request_id = ?
        LIMIT 1
        `,
        [requestId]
      );

      if (!request) {
        throw fail(
          404,
          "Registration request not found."
        );
      }

      if (request.status !== "pending") {
        throw fail(
          409,
          "This registration request has already been reviewed."
        );
      }

      if (
        !["Student", "Faculty"].includes(
          request.requested_role
        )
      ) {
        throw fail(
          400,
          "Only Student and Faculty requests can be reviewed here."
        );
      }

      const nextStatus =
        action === "approve"
          ? "approved"
          : "rejected";

      if (action === "approve") {
        // Find database role
        const role = await db.get(
          `
          SELECT role_id
          FROM roles
          WHERE role_name = ?
          LIMIT 1
          `,
          [request.requested_role]
        );

        if (!role) {
          throw new Error(
            `Role ${request.requested_role} is missing.`
          );
        }

        // Prevent duplicate account
        const existingUser = await db.get(
          `
          SELECT user_id
          FROM users
          WHERE LOWER(email) = LOWER(?)
          LIMIT 1
          `,
          [request.email]
        );

        if (existingUser) {
          throw fail(
            409,
            "An account already exists with this email."
          );
        }

        // Select academic profile table
        const profile =
          request.requested_role === "Student"
            ? {
                table: "students",
                key: "student_id",
                idColumn: "roll_no",
              }
            : {
                table: "faculty",
                key: "faculty_id",
                idColumn: "employee_id",
              };

        // Find matching academic records
        const records = await db.all(
          `
          SELECT
            ${profile.key} AS record_id,
            user_id,
            ${profile.idColumn} AS institutional_id,
            email

          FROM ${profile.table}

          WHERE
            LOWER(${profile.idColumn}) = LOWER(?)
            OR LOWER(email) = LOWER(?)
          `,
          [
            request.institutional_id,
            request.email,
          ]
        );

        // Verify academic identity
        if (records.length) {
          const record = records[0];

          const equal = (a, b) =>
            clean(a).toLowerCase() ===
            clean(b).toLowerCase();

          if (
            records.length !== 1 ||
            !equal(
              record.institutional_id,
              request.institutional_id
            ) ||
            !equal(
              record.email,
              request.email
            ) ||
            record.user_id != null
          ) {
            throw fail(
              409,
              "Academic record conflicts with the requested institutional ID or email. Verify the details before approval."
            );
          }
        }

        // Create approved login account
        const insertedUser = await db.run(
          `
          INSERT INTO users (
            role_id,
            full_name,
            email,
            password_hash,
            is_active
          )

          VALUES (?, ?, ?, ?, 1)
          `,
          [
            role.role_id,
            request.full_name,
            request.email,
            request.password_hash,
          ]
        );

        const userId = insertedUser.lastID;

        if (!userId) {
          throw new Error(
            "Could not create the approved user account."
          );
        }

        // Link existing academic record
        if (records.length === 1) {
          const linkResult = await db.run(
            `
            UPDATE ${profile.table}

            SET user_id = ?

            WHERE ${profile.key} = ?
              AND user_id IS NULL
            `,
            [
              userId,
              records[0].record_id,
            ]
          );

          if (linkResult.changes !== 1) {
            throw new Error(
              "Could not link the academic record."
            );
          }

          academicRecordLinked = true;
        }
      }

      // Update registration status
      const result = await db.run(
        `
        UPDATE registration_requests

        SET
          status = ?,
          reviewed_at = CURRENT_TIMESTAMP,
          reviewed_by = ?

        WHERE request_id = ?
          AND status = 'pending'
        `,
        [
          nextStatus,
          req.adminUserId,
          requestId,
        ]
      );

      if (result.changes !== 1) {
        throw new Error(
          "Could not update registration status."
        );
      }

      await db.exec("COMMIT");
      transactionStarted = false;

      return res.json({
        success: true,
        requestId,
        status: nextStatus,

        academicRecordLinked:
          action === "approve"
            ? academicRecordLinked
            : null,

        message:
          action === "reject"
            ? "Registration request rejected successfully."
            : academicRecordLinked
              ? "Account approved and academic record linked successfully."
              : "Account approved successfully. Academic enrollment is pending.",
      });
    } catch (error) {
      if (transactionStarted && db) {
        try {
          await db.exec("ROLLBACK");
        } catch (rollbackError) {
          console.error(
            "Approval Rollback Error:",
            rollbackError
          );
        }
      }

      console.error(
        "Registration Review Error:",
        error
      );

      if (error.httpStatus) {
        return res.status(error.httpStatus).json({
          success: false,
          message: error.message,
        });
      }

      if (
        String(error.code || "").startsWith(
          "SQLITE_CONSTRAINT"
        )
      ) {
        return res.status(409).json({
          success: false,
          message:
            "An account already exists with conflicting details.",
        });
      }

      return res.status(500).json({
        success: false,
        message:
          "Could not process this registration request.",
      });
    }
  }
);

// ==========================================
// EXPORT ROUTER
// ==========================================

export default router;
