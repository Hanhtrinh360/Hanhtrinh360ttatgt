import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './styles/base.css';
import { App } from './App';

// HashRouter (đường dẫn dạng /#/trang-chu) để web chạy được trên mọi máy chủ tĩnh mà không cần cấu hình thêm.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
