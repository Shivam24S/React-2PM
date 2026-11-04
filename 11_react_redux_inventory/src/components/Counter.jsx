import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  custom,
  customDecrement,
  decrement,
  increment,
  reset,
} from '../features/counter/counterSlice';
import { Plus, Minus, RotateCcw, Hash } from 'lucide-react';
import Button from './common/Button';

const Counter = () => {
  const { count } = useSelector((state) => state.counter);
  const dispatch = useDispatch();
  const [number, setNumber] = useState(5);

  return (
    <div className="counter-card-container">
      <div className="counter-card">
        <div className="counter-header">
          <div className="counter-badge">
            <Hash size={16} /> Redux State Demo
          </div>
          <h2 className="counter-title">Interactive Counter Example</h2>
          <p className="counter-subtitle">
            Demonstrating global Redux Toolkit state management alongside the Inventory system.
          </p>
        </div>

        <div className="counter-display">
          <span className="counter-value">{count}</span>
          <span className="counter-label">Current Value</span>
        </div>

        <div className="counter-controls">
          <Button
            variant="outline"
            onClick={() => dispatch(decrement())}
            icon={<Minus size={16} />}
          >
            Decrement (-1)
          </Button>

          <Button
            variant="secondary"
            onClick={() => dispatch(reset())}
            icon={<RotateCcw size={16} />}
          >
            Reset
          </Button>

          <Button
            variant="primary"
            onClick={() => dispatch(increment())}
            icon={<Plus size={16} />}
          >
            Increment (+1)
          </Button>
        </div>

        <div className="counter-custom-form">
          <label className="form-label" htmlFor="custom-amount">
            Custom Step Amount
          </label>
          <div className="custom-input-group">
            <input
              id="custom-amount"
              type="number"
              className="form-input"
              placeholder="Enter number..."
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
            <Button
              variant="outline"
              onClick={() => dispatch(customDecrement(Number(number) || 0))}
            >
              -{number || 0}
            </Button>
            <Button
              variant="primary"
              onClick={() => dispatch(custom(Number(number) || 0))}
            >
              +{number || 0}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Counter;
