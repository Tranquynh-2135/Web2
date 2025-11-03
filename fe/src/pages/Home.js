import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/auth';
import { productAPI, tableAPI, orderAPI } from '../services/api';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]); // Giỏ hàng tạm
  const [selectedTable, setSelectedTable] = useState(''); // Bàn chọn
  const [loading, setLoading] = useState(false);

  // Hàm load dữ liệu
  const loadData = async () => {
    try {
      const [pRes, tRes] = await Promise.all([productAPI.list(), tableAPI.list()]);
      setProducts(pRes.data);
      setTables(tRes.data.filter(t => t.status && t.status.trim().toUpperCase() === 'EMPTY'));
    } catch (error) {
      console.error('Load data error:', error);
      if (error.response?.status === 401) navigate('/login');
    }
  };

  // Chạy khi component mount
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Thêm sản phẩm vào giỏ
  const addItem = (productId, quantity = 1) => {
    setSelectedItems(prev => [...prev, { productId, quantity }]);
  };

  // Gửi đơn đặt hàng
  const onSubmitOrder = async () => {
    if (selectedItems.length === 0) {
      alert('Phải chọn ít nhất 1 món để đặt bàn!');
      return;
    }
    if (!selectedTable) {
      alert('Vui lòng chọn bàn!');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        tableId: selectedTable,
        items: selectedItems,
      };
      await orderAPI.create(orderData);
      alert('Đặt bàn thành công!');
      setSelectedItems([]);
      setSelectedTable('');
      loadData();
    } catch (error) {
      alert('Đặt bàn thất bại: ' + error.message);
    }
    setLoading(false);
  };

  // Nếu chưa đăng nhập
  if (!isAuthenticated) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">Chào mừng đến Quán Cafe</h1>
        <p className="text-lg">
          Vui lòng{' '}
          <a href="/login" className="text-blue-600 hover:underline">
            đăng nhập
          </a>{' '}
          để sử dụng.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Chào mừng đến Quán Cafe</h1>
      <div className="grid md:grid-cols-2 gap-6">
        {/* --- MENU --- */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Menu Món Ăn</h2>
          <ul className="space-y-2">
            {products.map(p => (
              <li key={p.id} className="bg-white p-4 rounded shadow flex items-center space-x-4">
                <div className="w-20 h-20 bg-gray-200 rounded-md overflow-hidden">
                  {p.imagePath ? (
                    <img
                      src={`http://localhost:8080/${p.imagePath}`}
                      alt={p.name}
                      className="w-full h-full object-cover"
                      onError={e => (e.target.style.display = 'none')}
                    />
                  ) : (
                    <span className="text-gray-500 text-xs">No Image</span>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">
                    {p.name} - {p.price} VND
                  </h3>
                  <p className="text-sm text-gray-600">{p.description}</p>
                </div>
                <button
                  onClick={() => addItem(p.id, 1)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Thêm (
                  {selectedItems
                    .filter(item => item.productId === p.id)
                    .reduce((sum, item) => sum + item.quantity, 0)}
                  )
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* --- BÀN VÀ GIỎ HÀNG --- */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Bàn Trống</h2>
          <select
            value={selectedTable}
            onChange={e => setSelectedTable(e.target.value)}
            className="w-full p-2 border rounded mb-4"
          >
            <option value="">Chọn bàn</option>
            {tables.map(t => (
              <option key={t.id} value={t.id}>
                Bàn {t.number}
              </option>
            ))}
          </select>

          <h3 className="font-semibold mb-2">
            Giỏ hàng ({selectedItems.length} món)
          </h3>
          <ul className="space-y-2 mb-4">
            {selectedItems.map((item, index) => (
              <li
                key={index}
                className="bg-gray-100 p-2 rounded flex justify-between items-center"
              >
                <span>
                  Sản phẩm ID: {item.productId} - SL: {item.quantity}
                </span>
                <button
                  onClick={() =>
                    setSelectedItems(selectedItems.filter((_, i) => i !== index))
                  }
                  className="text-red-500 hover:underline"
                >
                  Xóa
                </button>
              </li>
            ))}
          </ul>

          <form
            onSubmit={e => {
              e.preventDefault();
              onSubmitOrder();
            }}
            className="space-y-4"
          >
            <button
              type="submit"
              disabled={!selectedTable || selectedItems.length === 0 || loading}
              className="w-full bg-blue-600 text-white p-3 rounded disabled:bg-gray-400"
            >
              {loading ? 'Đang đặt...' : 'Đặt bàn & Gọi món'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Home;
