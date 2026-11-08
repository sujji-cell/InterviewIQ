import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AuthModel from "./AuthModel";

import {
  BsRobot,
  BsCoin,
  BsChevronDown
} from "react-icons/bs";

import {
  HiOutlineLogout,
  HiOutlineUser,
  HiOutlineClock
} from "react-icons/hi";

import { FaUserAstronaut } from "react-icons/fa";

import { setUserData } from "../redux/userSlice";


const ServerUrl = "http://localhost:8000";


function Navbar() {

  const { userData } = useSelector((state) => state.user);

  const [showCreditPopup, setShowCreditPopup] = useState(false);
  const [showUserPopup, setShowUserPopup] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showAuth , setShowAuth] = useState(false);

  // LOGOUT FUNCTION

  const handleLogout = async () => {

    try {

      await axios.get(`${ServerUrl}/api/auth/logout`, {
        withCredentials: true
      });

      dispatch(setUserData(null));

      setShowUserPopup(false);
      setShowCreditPopup(false);

      navigate("/auth");

    } catch (error) {

      console.error(
        "Logout error:",
        error.response?.data || error.message
      );

    }

  };


  // CLOSE POPUPS

  const closePopups = () => {
    if(!userData) {
        setShowAuth(true);
        return;
     }
    setShowCreditPopup(false);
    setShowUserPopup(false);
  };


  return (

    <>

      <nav className="navbar-container">

        <motion.div

          className="navbar-content"

          initial={{ opacity: 0, y: -20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ duration: 0.5 }}

        >

          {/* LOGO */}

          <div
            className="navbar-logo"
            onClick={() => navigate("/")}
          >

            <div className="logo-icon">
              <BsRobot size={24} />
            </div>

            <h2>
              Interview<span>IQ</span>
            </h2>

          </div>


          {/* NAVBAR ACTIONS */}

          <div className="navbar-actions">


            {/* CREDIT SECTION */}

            <div className="navbar-dropdown-wrapper">

              <button

                className="credit-button"

                onClick={() => {
                  setShowCreditPopup(!showCreditPopup);
                  setShowUserPopup(false);
                }}

              >

                <BsCoin className="coin-icon" size={19} />

                <span>{userData?.credits ?? 0}</span>

                <BsChevronDown size={12} />

              </button>


              <AnimatePresence>

                {showCreditPopup && (

                  <motion.div

                    className="navbar-popup credit-popup"

                    initial={{ opacity: 0, y: 10, scale: 0.95 }}

                    animate={{ opacity: 1, y: 0, scale: 1 }}

                    exit={{ opacity: 0, y: 10, scale: 0.95 }}

                    transition={{ duration: 0.2 }}

                  >

                    <div className="popup-heading">

                      <BsCoin size={22} />

                      <h3>Your Credits</h3>

                    </div>

                    <div className="credit-balance">

                      <h2>{userData?.credits ?? 0}</h2>

                      <p>Available Credits</p>

                    </div>

                    <button

                      className="popup-primary-button"

                      onClick={() => {
                        closePopups();
                        navigate("/pricing");
                      }}

                    >

                      Get More Credits →

                    </button>

                  </motion.div>

                )}

              </AnimatePresence>

            </div>


            {/* USER PROFILE */}

            <div className="navbar-dropdown-wrapper">

              <button

                className="profile-button"

                onClick={() => {
                    if(!userData) {
                      setShowAuth(true);
                      return;
                    }
                  setShowUserPopup(!showUserPopup);
                  setShowCreditPopup(false);
                }}

              >

                {userData?.profilePic ? (

                  <img
                    src={userData.profilePic}
                    alt="Profile"
                    className="profile-image"
                  />

                ) : (

                  <FaUserAstronaut size={19} />

                )}

                <span className="profile-name">

                  {userData?.name?.split(" ")[0] || "User"}

                </span>

                <BsChevronDown size={12} />

              </button>


              <AnimatePresence>

                {showUserPopup && (

                  <motion.div

                    className="navbar-popup user-popup"

                    initial={{ opacity: 0, y: 10, scale: 0.95 }}

                    animate={{ opacity: 1, y: 0, scale: 1 }}

                    exit={{ opacity: 0, y: 10, scale: 0.95 }}

                    transition={{ duration: 0.2 }}

                  >

                    {/* USER INFORMATION */}

                    <div className="user-popup-header">

                      <div className="popup-user-avatar">

                        {userData?.profilePic ? (

                          <img
                            src={userData.profilePic}
                            alt="Profile"
                          />

                        ) : (

                          <FaUserAstronaut size={22} />

                        )}

                      </div>

                      <div className="user-details">

                        <h3>{userData?.name || "User"}</h3>

                        <p>
                          {userData?.email || "Welcome to InterviewIQ"}
                        </p>

                      </div>

                    </div>


                    {/* MENU OPTIONS */}

                    <div className="popup-menu">

                      <button

                        onClick={() => {
                          closePopups();
                          navigate("/history");
                        }}

                      >

                        <HiOutlineClock size={19} />

                        Interview History

                      </button>


                      <button

                        onClick={() => {
                          closePopups();
                          navigate("/profile");
                        }}

                      >

                        <HiOutlineUser size={19} />

                        My Profile

                      </button>


                      <div className="popup-divider"></div>


                      <button

                        className="logout-button"

                        onClick={handleLogout}

                      >

                        <HiOutlineLogout size={19} />

                        Logout

                      </button>

                    </div>

                  </motion.div>

                )}

              </AnimatePresence>

            </div>

          </div>

        </motion.div>

        {showAuth && (
            <AuthModel onClose={() => setShowAuth(false)} />
     )}
      </nav>


      {/* ALL CSS IN THE SAME FILE */}

      <style>{`

        /* NAVBAR */

        .navbar-container {
          width: 100%;
          height: 80px;
          background: rgba(255,255,255,0.95);
          display: flex;
          align-items: center;
          justify-content: center;
          position: sticky;
          top: 0;
          z-index: 1000;
          border-bottom: 1px solid #edf0f5;
          backdrop-filter: blur(15px);
        }

        .navbar-content {
          width: 100%;
          max-width: 1250px;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }


        /* LOGO */

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          user-select: none;
        }

        .logo-icon {
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg,#7357f6,#9c7bff);
          color: white;
          border-radius: 12px;
          box-shadow: 0 5px 15px rgba(115,87,246,0.25);
          transition: 0.3s ease;
        }

        .navbar-logo:hover .logo-icon {
          transform: rotate(-8deg) scale(1.08);
        }

        .navbar-logo h2 {
          font-size: 23px;
          font-weight: 800;
          letter-spacing: -1px;
          color: #20243a;
        }

        .navbar-logo h2 span {
          color: #8063f7;
        }


        /* ACTIONS */

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .navbar-dropdown-wrapper {
          position: relative;
        }


        /* CREDIT BUTTON */

        .credit-button {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 11px 17px;
          background: #f5f3ff;
          border: 1px solid #e8e1ff;
          border-radius: 10px;
          color: #6749d8;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.3s ease;
        }

        .credit-button:hover {
          background: #ece7ff;
          transform: translateY(-2px);
        }

        .coin-icon {
          color: #f0a928;
        }


        /* PROFILE BUTTON */

        .profile-button {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px 13px 7px 8px;
          border-radius: 12px;
          background: white;
          border: 1px solid #e9eaf0;
          color: #35394e;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s ease;
        }

        .profile-button:hover {
          background: #f8f7ff;
          border-color: #d9ceff;
        }

        .profile-image {
          width: 34px;
          height: 34px;
          object-fit: cover;
          border-radius: 50%;
        }

        .profile-name {
          max-width: 100px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }


        /* POPUPS */

        .navbar-popup {
          position: absolute;
          top: 55px;
          right: 0;
          background: white;
          border: 1px solid #ececf2;
          border-radius: 15px;
          box-shadow: 0 15px 45px rgba(28,25,65,0.13);
          z-index: 1100;
          overflow: hidden;
        }


        /* CREDIT POPUP */

        .credit-popup {
          width: 260px;
          padding: 20px;
        }

        .popup-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #7959ed;
        }

        .popup-heading h3 {
          font-size: 15px;
          color: #282c40;
        }

        .credit-balance {
          text-align: center;
          padding: 23px 0;
          margin: 15px 0;
          background: #f7f5ff;
          border-radius: 12px;
        }

        .credit-balance h2 {
          font-size: 34px;
          color: #7659ed;
        }

        .credit-balance p {
          font-size: 12px;
          color: #888ba0;
          margin-top: 5px;
        }

        .popup-primary-button {
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 9px;
          background: linear-gradient(135deg,#7357f6,#9878ff);
          color: white;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          transition: 0.3s;
        }

        .popup-primary-button:hover {
          box-shadow: 0 5px 15px rgba(115,87,246,0.3);
          transform: translateY(-2px);
        }


        /* USER POPUP */

        .user-popup {
          width: 280px;
        }

        .user-popup-header {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 13px;
          background: #faf9ff;
          border-bottom: 1px solid #eeeeF5;
        }

        .popup-user-avatar {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ede8ff;
          color: #7959ed;
          overflow: hidden;
        }

        .popup-user-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .user-details {
          min-width: 0;
        }

        .user-details h3 {
          font-size: 14px;
          color: #282c40;
          margin-bottom: 5px;
        }

        .user-details p {
          font-size: 11px;
          color: #8b8fa2;
          overflow-wrap: anywhere;
        }


        /* MENU */

        .popup-menu {
          padding: 9px;
        }

        .popup-menu button {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px;
          background: transparent;
          border: none;
          border-radius: 8px;
          text-align: left;
          font-size: 13px;
          color: #53576c;
          cursor: pointer;
          transition: 0.2s;
        }

        .popup-menu button:hover {
          background: #f4f1ff;
          color: #7659ed;
        }

        .popup-divider {
          height: 1px;
          background: #eeeeF5;
          margin: 7px 0;
        }

        .popup-menu .logout-button {
          color: #e05252;
        }

        .popup-menu .logout-button:hover {
          background: #fff0f0;
          color: #d93636;
        }


        /* RESPONSIVE */

        @media (max-width: 600px) {

          .navbar-container {
            height: 72px;
          }

          .navbar-content {
            padding: 0 15px;
          }

          .navbar-logo {
            gap: 8px;
          }

          .navbar-logo h2 {
            font-size: 19px;
          }

          .logo-icon {
            width: 37px;
            height: 37px;
          }

          .navbar-actions {
            gap: 9px;
          }

          .credit-button {
            padding: 10px;
            gap: 6px;
          }

          .profile-button {
            padding: 6px;
            gap: 5px;
          }

          .profile-name {
            display: none;
          }

          .navbar-popup {
            top: 48px;
          }

          .user-popup {
            width: min(280px, calc(100vw - 20px));
          }

          .credit-popup {
            width: 240px;
          }

        }

      `}</style>

    </>

  );

}

export default Navbar;