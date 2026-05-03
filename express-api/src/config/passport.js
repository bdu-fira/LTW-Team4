const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const db = require("./db");

// ─── Hàm tìm hoặc tạo user từ OAuth ──────────────────────────────────────────
const findOrCreateOAuthUser = ({ email, name, provider, providerId }, done) => {
  const providerCol = `${provider}_id`; // "google_id" hoặc "facebook_id"

  // 1. Tìm theo provider_id trước
  db.query(
    `SELECT * FROM users WHERE ${providerCol} = ?`,
    [providerId],
    (err, rows) => {
      if (err) return done(err);

      // Đã tồn tại → trả về luôn
      if (rows.length > 0) return done(null, rows[0]);

      // 2. Nếu có email → tìm theo email (merge tài khoản)
      if (email) {
        db.query(
          "SELECT * FROM users WHERE email = ?",
          [email],
          (err, rows) => {
            if (err) return done(err);

            if (rows.length > 0) {
              // Liên kết provider_id vào tài khoản cũ
              db.query(
                `UPDATE users SET ${providerCol} = ? WHERE email = ?`,
                [providerId, email],
                (err) => {
                  if (err) return done(err);
                  // Fetch lại user sau UPDATE để lấy data mới nhất
                  db.query(
                    "SELECT * FROM users WHERE email = ?",
                    [email],
                    (err, updatedRows) => {
                      if (err) return done(err);
                      return done(null, updatedRows[0]);
                    }
                  );
                }
              );
            } else {
              // 3. Tạo user mới
              db.query(
                `INSERT INTO users (email, name, ${providerCol}, role) VALUES (?, ?, ?, 'user')`,
                [email, name, providerId],
                (err, result) => {
                  if (err) return done(err);
                  return done(null, {
                    id: result.insertId,
                    email,
                    name,
                    role: "user",
                  });
                }
              );
            }
          }
        );
      } else {
        // Không có email (Facebook có thể thiếu) → tạo mới không có email
        db.query(
          `INSERT INTO users (name, ${providerCol}, role) VALUES (?, ?, 'user')`,
          [name, providerId],
          (err, result) => {
            if (err) return done(err);
            return done(null, {
              id: result.insertId,
              email: null,
              name,
              role: "user",
            });
          }
        );
      }
    }
  );
};

// ─── Google Strategy ──────────────────────────────────────────────────────────
passport.use(
  new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:  "/api/auth/google/callback",
    },
    (accessToken, refreshToken, profile, done) => {
      findOrCreateOAuthUser(
        {
          email:      profile.emails?.[0]?.value || null,
          name:       profile.displayName,
          provider:   "google",
          providerId: profile.id,
        },
        done
      );
    }
  )
);

// ─── Facebook Strategy ────────────────────────────────────────────────────────
passport.use(
  new FacebookStrategy(
    {
      clientID:      process.env.FACEBOOK_APP_ID,
      clientSecret:  process.env.FACEBOOK_APP_SECRET,
      callbackURL:   "/api/auth/facebook/callback",
      profileFields: ["id", "emails", "displayName"],
    },
    (accessToken, refreshToken, profile, done) => {
      findOrCreateOAuthUser(
        {
          email:      profile.emails?.[0]?.value || null,
          name:       profile.displayName,
          provider:   "facebook",
          providerId: profile.id,
        },
        done
      );
    }
  )
);

module.exports = passport;