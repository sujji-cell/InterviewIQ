import React from 'react'
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { FaTimes } from 'react-icons/fa';

function AuthModel(onClose) {
    const {userData} = useSelector((state) => state.user);

    useEffect(() => {
        if (userData) {
            onClose();
        }
    }, [userData, onClose]); 
  return (
    <div className='w-full h-screen bg-[f3f3f3] flex justify-center items-center px-6 py-20'>
       <div className='w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-gray-200'>
          <button  onClick ={onClose} className='bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-300'>
            <FaTimes size={20} onClick={onClose} />
          </button>
          <Auth isModel={true} />
       </div>
    </div>
  )
}


export default AuthModel