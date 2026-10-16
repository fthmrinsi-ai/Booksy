import "./AdminAuthLayout.css";

const AdminAuthLayout = ({
  children,
  title,
  description,
  leftTitle,
  leftDescription,
  showLock = false,
}) => {
  return (
    <div className="admin-auth-page">

      <div className="admin-auth-card">

        {/* LEFT SIDE */}
        <div className="admin-auth-left">

          <div className="admin-brand">
            <span className="brand-book">▱</span>
            <span>Booksy</span>
          </div>

          {showLock && (
            <div className="admin-lock">
              <span>♙</span>
            </div>
          )}

          <div className="admin-left-content">
            <h1>{leftTitle}</h1>

            <p>{leftDescription}</p>
          </div>

        </div>


        {/* RIGHT SIDE */}
        <div className="admin-auth-right">

          <div className="admin-auth-content">

            <h2>{title}</h2>

            {description && (
              <p className="admin-auth-description">
                {description}
              </p>
            )}

            {children}

          </div>

        </div>

      </div>


      {/* FOOTER */}
      <div className="admin-auth-footer">
        © 2024 Booksy. Crafted for the literary soul.
      </div>

    </div>
  );
};

export default AdminAuthLayout;