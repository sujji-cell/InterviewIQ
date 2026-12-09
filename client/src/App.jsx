import { Navigate, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Home from './pages/Home.jsx'
import Auth from './pages/Auth.jsx'
import axios from 'axios'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice.js'
import UnifiedInterviewPage from './pages/UnifiedInterviewPage.jsx'
import InterviewHistory from './pages/InterviewHistory.jsx'
import Pricing from './pages/Pricing.jsx'
import InterviewReport from './pages/InterviewReport.jsx'

export const ServerUrl = ""

axios.defaults.withCredentials = true;
axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(`${ServerUrl}/api/user/current-user`, { withCredentials: true });
        const userPayload = result.data?.user ?? result.data;
        dispatch(setUserData(userPayload));
      } catch (error) {
        console.error("Error fetching current user:", error);
        dispatch(setUserData(null));
      }
    };

    getUser();
  }, [dispatch]);

  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/auth' element={<Auth />} />
        <Route path='/interview' element={<UnifiedInterviewPage />} />
        <Route path='/interview/:id' element={<UnifiedInterviewPage />} />
        <Route path='/history' element={<InterviewHistory />} />
        <Route path='/pricing' element={<Pricing />} />
        <Route path='/report/:id' element={<InterviewReport />} />
        {/* Redirect legacy independent assessment routes into the unified workflow */}
        <Route path='/dsa' element={<Navigate to='/interview' replace />} />
        <Route path='/dsa/:id' element={<Navigate to='/interview' replace />} />
        <Route path='/quiz' element={<Navigate to='/interview' replace />} />
        <Route path='/quiz/:id' element={<Navigate to='/interview' replace />} />
        <Route path='/performance' element={<Navigate to='/history' replace />} />
        <Route path='/performance/:id' element={<Navigate to='/history' replace />} />
      </Routes>
    </MotionConfig>
  )
}

export default App
