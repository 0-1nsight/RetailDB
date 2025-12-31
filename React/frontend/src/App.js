import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/data')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then((data) => {
        console.log('Fetched data:', data); // Log the fetched data
        setData(data);
      })
      .catch((error) => {
        console.error('Fetch error:', error); // Log any errors
        setError(error);
      });
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Flask and React Integration</h1>
        {error ? (
          <p>Error: {error.message}</p>
        ) : data ? (
          <div>
            <p>{data.message}</p>
            <ul>
              {data.items && data.items.map((item, index) => (
                <li key={index}>
                  <strong>{item.name}</strong>: Sales - {item.sales}, Target - {item.target}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>Loading...</p>
        )}
      </header>
    </div>
  );
}

export default App;
