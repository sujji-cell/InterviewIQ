import { useState } from "react";
import { LiaRobotSolid } from "react-icons/lia";
import { IoSparkles } from "react-icons/io5";
import { motion } from "motion/react"
import { FcGoogle } from "react-icons/fc";
import { auth } from '../utils/firebase';
import { signInWithPopup } from 'firebase/auth';
import axios from 'axios';
import { ServerUrl } from '../App.jsx';
import { provider } from '../utils/firebase';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice.js';
import { FaTimes } from 'react-icons/fa';

function Auth({isModel = false, onClose }) {
     const dispatch = useDispatch();

    const [authError, setAuthError] = useState("");

    const handleGoogleAuth = async() => {
        setAuthError("");
        try {
            const response = await signInWithPopup(auth, provider);
            const name = response.user.displayName;
            const email = response.user.email;
            const res = await axios.post(`${ServerUrl}/api/auth/google`, { name, email }, { withCredentials: true });
            console.info("Google sign-in succeeded", res.data);
            dispatch(setUserData(res.data));
        }catch (error) {
            console.log("Google authentication failed:", error);
            setAuthError(error.response?.data?.message ?? error.message ?? "Google sign-in failed");
            dispatch(setUserData(null)); // Clear user data on error
        }



    }

  return (
    <div className={`flex items-center justify-center px-4 ${isModel ? "w-full bg-transparent py-0" : "min-h-screen bg-slate-50 py-12"}`}>
        <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5 }}
        className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">

              {isModel && (
                <button
                  onClick={onClose}
                  aria-label="Close sign-in dialog"
                  className="absolute right-4 top-4 rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <FaTimes size={18} />
                </button>
              )}
        
              <div className='flex items-center justify-center gap-3 mb-6'> 
                  <div className ='bg-black text-white p-2 rounded-lg'> 
                      <LiaRobotSolid  size={18}/>
                  </div>

                  <h2 className='font-semibold text-lg'>InterviewIQ.AI</h2>
                   
              </div>

              <h1 className ='text-2xl md:text-3xl font-bold text-center leading-snug mb-6'>
                 Continue with
                 <span className='bg-green-100 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2'>
                     <IoSparkles  size={18}/>
                     AI Smart Interviewer
                 </span>

              </h1>
              <p className ='text-center text-gray-500 text-sm md:text-base leading-relaxed mb-6'>Sign in to your account </p>
              
               <motion.button
               onClick={handleGoogleAuth}
              whileHover={{ scale: 1.02, backgroundColor: "#262626" }}
              whileTap={{opacity:1 , scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="w-full flex items-center justify-center gap-3 bg-black text-white py-3 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all mb-4">
              <FcGoogle size={22} />
              <span>Continue with Google</span>
              </motion.button>

              {authError && <p role="alert" className="text-center text-sm text-red-600">{authError}</p>}

        </motion.div>
    </div>
  )
}

export default Auth