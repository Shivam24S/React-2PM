import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteProduct, setEditValue } from "../features/inventorySlice";

const List = () => {
    const products = useSelector((state) => state.inventory.products);

    const dispatch = useDispatch();


    const [query, setQuery] = useState({

        Search: "",
        option: ""

    })

    const handleChange = (field, e) => {
        setQuery((prev) => {
            return {
                ...prev,
                [field]: e.target.value,
            };

        });
    };


    const handleSubmit = (e) => {
        e.preventDefault();
    }

    const handleReset = () => {
        setQuery({
            Search: "",
            option: "Ascending"
        })
    }

    const filterList = products.filter((p) => p.name.toLowerCase().includes(query.Search.toLowerCase()))

    const sortList = [...filterList].sort((a, b) => {
        if (query.option === "Ascending") {
            return a.id - b.id;
        }
        if (query.option === "Descending") {
            return b.id - a.id
        }
        if (query.option === "PriceAscending") {
            return Number(a.price) - Number(b.price)
        }
        if (query.option === "PriceDescending") {
            return Number(b.price) - Number(a.price)
        }
        if (query.option === "QuantityAscending") {
            return Number(a.qty) - Number(b.qty)
        }
        if (query.option === "QuantityDescending") {
            return Number(b.qty) - Number(a.qty)
        }
    })


    console.log("sortList", sortList);
    return (
        <>
            <form onSubmit={handleSubmit}>
                <input type="text" value={query.Search} onChange={(e) => handleChange("Search", e)} placeholder="enter products name" />

                <select name="" id="" value={query.option} onChange={(e) => handleChange("option", e)} >
                    <option value="Ascending">Ascending</option>
                    <option value="Descending">Descending</option>
                    <option value="PriceAscending">Price Ascending</option>
                    <option value="PriceDescending">Price Descending</option>
                    <option value="QuantityAscending">Quantity Ascending</option>
                    <option value="QuantityDescending">Quantity Descending</option>
                </select>
                <button type="submit">Search</button>
                <button type="reset" onClick={handleReset}>clear all filter</button>
            </form>


            <br />
            <br />

            {sortList.length === 0 ? "no data found" :
                <table border={2}>
                    <thead>
                        <tr>
                            <th>sr</th>
                            <th>name</th>
                            <th>qty</th>
                            <th>price</th>
                            <th>category</th>
                            <th colSpan={2}>action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortList.map((l, index) => {
                            return (
                                <tr key={l.id}>
                                    <td>{index + 1}</td>
                                    <td>{l.name}</td>
                                    <td>{l.qty}</td>
                                    <td>{l.price}</td>
                                    <td>{l.category}</td>
                                    <td>
                                        <button onClick={() => dispatch(setEditValue(l.id))} >Edit</button>
                                    </td>
                                    <td>
                                        <button onClick={() => dispatch(deleteProduct(l.id))}>
                                            Delete
                                        </button>
                                    </td>

                                </tr>
                            );
                        })}
                    </tbody>
                </table>}
        </>
    );
};

export default List;
