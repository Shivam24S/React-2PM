import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  custom,
  customDecrement,
  decrement,
  increment,
  reset,
} from "./features/counterSlice";
import Add from "./components/Add";
import Counter from "./components/Counter";
import List from "./components/List";
import InventoryStats from "./components/InventoryStats";

const App = () => {
  return (
    <>
      {/* <Counter /> */}

      <InventoryStats />

      <Add /><br /><br />
      <List />
    </>
  );
};

export default App;
