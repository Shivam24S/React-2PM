import React from 'react'
import { trips } from '../../data/trip'
import { useParams } from 'react-router-dom'

const Booking = () => {

    const {id}=useParams()
    const trip=trips.find((t)=>t.id === Number(id))
    
  return (
    <>
    
    <h1>{trip.name}</h1>
    </>
  )
}

export default Booking