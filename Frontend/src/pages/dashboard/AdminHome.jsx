import React, { useEffect } from 'react'
import Navbar from '../../components/dashboard/Navbar';
import { useNavigate } from 'react-router';

const AdminHome = () => {

  const navigate = useNavigate()

  useEffect(()=>{
    if(!sessionStorage.getItem("adminToken")){
      navigate("/dashboard/adminlogin")
    }
  },[])

  return (
    <>
      <Navbar />
      <div className="flex items-center justify-center bg-zinc-100 p-4">
        <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.08)]">
          <h1 className="text-2xl font-bold text-zinc-800">Welcome to Admin Dashboard</h1>
          <p className="text-zinc-600">Use the navigation bar to manage categories and settings.</p>
        </div>
      </div>
    </>
  )
}

export default AdminHome