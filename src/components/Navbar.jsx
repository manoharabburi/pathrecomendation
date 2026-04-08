import { Link, NavLink } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 mb-8">
      <nav className="pro-nav mx-6 mt-6">
        <div className="container-pro py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="icon-container bg-gradient-primary text-white">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <div>
              <div className="text-heading-4 text-gradient-primary">EduFlow</div>
              <div className="text-caption">Smart Learning Platform</div>
            </div>
          </Link>

          <div className="flex items-center space-x-2">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `pro-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Home
            </NavLink>
            {user ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Profile
                </NavLink>
                <NavLink
                  to="/forum"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Forum
                </NavLink>
                <NavLink
                  to="/mentors"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Mentors
                </NavLink>
                <NavLink
                  to="/learning-path"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Learning
                </NavLink>
                <NavLink
                  to="/analytics"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Analytics
                </NavLink>
                <NavLink
                  to="/ai-content"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  AI Studio
                </NavLink>
                <div className="h-6 w-px bg-gray-300 mx-2"></div>
                <button
                  onClick={logout}
                  className="pro-nav-link text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `pro-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className="btn-primary"
                >
                  Get Started
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
