import React from 'react'
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
function timer({timeLeft , totalTime }) {
    const percentage = (timeLeft / totalTime )*100
  return (
    <div className='w-20 h-20'>
      <CircularProgressbar
      value={percentage} text={`${percentage}%`}
      />
    </div>
  )
}

export default timer