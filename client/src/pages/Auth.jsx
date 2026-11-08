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

function Auth({isModel = false }) {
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
    <div className={`
        'w-full ${isModel ? 'h-screen' : 'h-full'} bg-[f3f3f3] flex justify-center items-center px-6 py-20'`}>
        <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5 }}
        className={`
            'w-full ${isModel ? 'h-screen' : 'h-full'} max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-gray-200'`}>
        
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
                     <AI>AI</AI> Smart Interviewer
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