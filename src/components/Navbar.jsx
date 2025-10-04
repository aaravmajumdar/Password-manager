import React from 'react'

const Navbar = () => {
  return (
    <div className="w-full h-16 bg-slate-700 flex items-center justify-around text-4xl text-white font-bold">
      <h1>Pas<span className='text-green-500 justify-around'>Key</span></h1> 
      <button
        className='bg-green-500 rounded-full px-2 py-1 flex items-center gap-2 border-4'
        onClick={() => window.open('https://github.com/aaravmajumdar/Password-manager', '_blank')}
      >
        <img
          className='w-10 h-10 invert'
          src='https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg'
          alt='GitHub'
        />
        <span className='text-slate-100'>Github</span>
      </button>
    </div>
  )
}

export default Navbar
