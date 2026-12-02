import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import Loading from './component/Loading';

const Root = () => {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <App />
      {loading && <Loading onDone={() => setLoading(false)} />}
    </>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);