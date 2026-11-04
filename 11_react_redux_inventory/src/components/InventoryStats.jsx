import React from 'react'
import { useSelector } from 'react-redux'



const InventoryStats = () => {

    const product = useSelector((state)=>state.inventory.products)
    console.log("product",product);

    const Valuation =product.reduce((acc,curr)=>{
        return(acc+=curr.price * curr.qty)
    },0)
    console.log("valuation",Valuation)

    const highStock = product.filter((p)=>p.qty >10).length

    const LowStock = product.filter((p)=>p.qty <= 10).length
    
    return (
        <>

        <h1>Total products:-{product.length}</h1>

        <h1>Total Valuation :-{Valuation}</h1>

        <h1>High Stocks Products:-{highStock}</h1>

        <h1>Low Stocks :- {LowStock}</h1>

        </>
    )
}

export default InventoryStats