import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Auth from './pages/Auth.jsx'
import axios from 'axios'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice.js'
import InterviewPage from './pages/InterviewPage.jsx'

export const ServerUrl = "http://localhost:8000"

function App() {

  const dispatch = useDispatch();

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(`${ServerUrl}/api/user/current-user`, { withCredentials: true });
        dispatch(setUserData(result.data));
      } catch (error) {
        console.error("Error fetching current user:", error);
        dispatch(setUserData(null)); // Clear user data on error
      }
    };

    getUser();
  }, [dispatch]);



  return (
   <Routes>
     <Route path='/' element={<Home />} />
     <Route path='/auth' element={<Auth />} />
     <Route path='/interview' element={<InterviewPage />} />
     <Route path='/history' element={<InterviewHistory />} />
     <Route path='/pricing' element={<Pricing />} />
     <Route path='/report/:id' element={<InterviewReport />} />

   </Routes>
  )
}

export default App
