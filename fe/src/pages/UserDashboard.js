import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/auth';
import { productAPI, tableAPI, orderAPI } from '../services/api';
import { useForm } from 'react-hook-form';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const { handleSubmit, reset } = useForm();
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingPay, setLoadingPay] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
      loadOrders();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [pRes, tRes] = await Promise.all([productAPI.list(), tableAPI.list()]);
      setProducts(pRes.data);
      setTables(tRes.data);
    } catch (error) {
      console.error('Load data error:', error);
      if (error.response?.status === 401) logout();
    }
  };

  const loadOrders = async () => {
    try {
      const res = await orderAPI.list();
      setOrders(res.data.filter(o => o.userId === user.sub));
    } catch (error) {
      console.error('Load orders error:', error);
    }
  };

  const addItem = (productId, quantity = 1) => {
    setSelectedItems(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing) {
        return prev.map(i =>
          i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { productId, quantity }];
    });
  };

  const decreaseItem = (productId) => {
    setSelectedItems(prev =>
      prev
        .map(i =>
          i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter(i => i.quantity > 0)
    );
  };

  const removeItem = (productId) => {
    setSelectedItems(prev => prev.filter(i => i.productId !== productId));
  };

  const totalPrice = selectedItems.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  const onSubmitOrder = async () => {
    if (!selectedTable) {
      alert('Vui lòng chọn bàn!');
      return;
    }
    if (selectedItems.length === 0) {
      alert('Giỏ hàng trống!');
      return;
    }

    const orderData = {
      tableId: selectedTable,
      items: selectedItems,
    };

    try {
      await orderAPI.create(orderData);
      alert('Tạo đơn hàng thành công!');
      reset();
      setSelectedItems([]);
      setSelectedTable('');
      loadData();
      loadOrders();
    } catch (error) {
      alert('Tạo đơn hàng thất bại: ' + error.message);
    }
  };

  const payOrder = async (orderId) => {
    setLoadingPay(true);
    try {
      await orderAPI.payOrder(orderId);
      alert('Thanh toán thành công!');
      loadOrders();
    } catch (error) {
      alert('Thanh toán thất bại: ' + error.message);
    }
    setLoadingPay(false);
  };

  const pendingOrders = orders.filter(o => o.status === 'PENDING');
  const paidOrders = orders.filter(o => o.status === 'PAID');

  return (
    <div className="p-6 bg-[#f5efe6] min-h-screen font-sans">
      <h1 className="text-3xl font-bold mb-8 text-center text-[#6b4f4f]">
        Xin chào, {user?.name || 'Khách hàng'} ☕
      </h1>

      {/* --- MENU + GIỎ HÀNG --- */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* MENU */}
        <div className="lg:col-span-2 bg-[#fff8f0] p-5 rounded-2xl shadow-md border border-[#eaddcf]">
          <h2 className="text-2xl font-semibold mb-4 text-[#6b4f4f]">🍽️ Menu Món Ăn</h2>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {products.map(p => {
              const imgSrc = p.imagePath ? `http://localhost:8080/${p.imagePath}` : null;
              return (
                <div
                  key={p.id}
                  className="border border-[#e4d4c3] rounded-xl p-3 bg-[#fffdf8] flex flex-col justify-between shadow-sm hover:shadow-md transition"
                >
                  <div className="w-full h-40 bg-[#f0ebe3] rounded-lg mb-2 overflow-hidden">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        onError={(e) => (e.target.style.display = 'none')}
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center text-[#a47148] opacity-70">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-[#6b4f4f]">{p.name}</h3>
                    <p className="text-sm text-[#8d7b68]">{p.description}</p>
                    <p className="mt-1 font-medium text-[#b08968]">{p.price} VND</p>
                  </div>
                  <button
                    onClick={() => addItem(p.id, 1)}
                    className="mt-2 bg-[#b08968] hover:bg-[#a47148] text-white px-3 py-2 rounded-lg transition-all"
                  >
                    + Thêm
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* GIỎ HÀNG */}
        <div className="bg-[#fff8f0] p-5 rounded-2xl shadow-md border border-[#eaddcf]">
          <h2 className="text-2xl font-semibold mb-4 text-[#6b4f4f]">🪑 Chọn bàn & Giỏ hàng</h2>

          <select
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            className="w-full p-2 border border-[#d6ccc2] rounded mb-4 bg-[#fffdf8] focus:ring-2 focus:ring-[#b08968]"
          >
            <option value="">-- Chọn bàn --</option>
            {tables.map(t => {
              const status = t.status?.trim().toUpperCase();
              const isEmpty = status === 'EMPTY';
              return (
                <option
                  key={t.id}
                  value={t.id}
                  disabled={!isEmpty}
                >
                  Bàn {t.number} ({status === 'EMPTY' ? 'Trống ✅' : status === 'OCCUPIED' ? 'Có khách 🚫' : 'Đã thanh toán 💰'})
                </option>
              );
            })}
          </select>

          <div className="mb-4">
            <h3 className="font-semibold mb-2 text-[#6b4f4f]">🛒 Giỏ hàng</h3>
            {selectedItems.length === 0 ? (
              <p className="text-sm text-[#8d7b68]">Chưa có món nào.</p>
            ) : (
              <ul className="space-y-2">
                {selectedItems.map((item) => {
                  const p = products.find(pr => pr.id === item.productId);
                  return (
                    <li
                      key={item.productId}
                      className="flex justify-between items-center bg-[#f5efe6] p-2 rounded-lg border border-[#e4d4c3]"
                    >
                      <span className="font-medium text-[#6b4f4f]">{p?.name || 'Món'}</span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => decreaseItem(item.productId)}
                          className="bg-[#e4d4c3] hover:bg-[#d6ccc2] text-[#6b4f4f] px-2 rounded"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => addItem(item.productId, 1)}
                          className="bg-[#e4d4c3] hover:bg-[#d6ccc2] text-[#6b4f4f] px-2 rounded"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-[#a47148] hover:underline"
                        >
                          Xóa
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {selectedItems.length > 0 && (
            <div className="mb-4 font-semibold text-right text-[#6b4f4f]">
              Tổng tiền: {totalPrice} VND
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmitOrder)}>
            <button
              type="submit"
              disabled={!selectedTable || selectedItems.length === 0}
              className="w-full bg-[#b08968] text-white p-3 rounded-lg hover:bg-[#a47148] transition-all disabled:bg-[#d6ccc2]"
            >
              Đặt bàn & Gọi món
            </button>
          </form>
        </div>
      </div>

      {/* ĐƠN HÀNG */}
      <div className="mt-10 bg-[#fff8f0] p-6 rounded-2xl shadow-md border border-[#eaddcf]">
        <h2 className="text-2xl font-semibold mb-4 text-[#6b4f4f]">📦 Đơn hàng của bạn</h2>

        <h3 className="text-xl font-semibold text-[#a47148] mb-2">🕓 Đơn hàng đang chờ thanh toán</h3>
        {pendingOrders.length === 0 ? (
          <p className="text-[#8d7b68] mb-4">Không có đơn hàng đang chờ.</p>
        ) : (
          <ul className="space-y-3 mb-6">
            {pendingOrders.map(o => (
              <li key={o.id} className="border border-[#e4d4c3] rounded-xl p-4 flex justify-between items-center bg-[#f9f5f0]">
                <div>
                  <p className="font-semibold text-[#6b4f4f]">
                    Đơn #{o.id.substring(0, 8)} - {o.totalAmount} VND
                  </p>
                  <p className="text-sm text-[#8d7b68]">Trạng thái: {o.status}</p>
                </div>
                <button
                  onClick={() => payOrder(o.id)}
                  disabled={loadingPay}
                  className="bg-[#b08968] hover:bg-[#a47148] text-white px-4 py-2 rounded-lg disabled:bg-[#d6ccc2]"
                >
                  {loadingPay ? 'Đang thanh toán...' : 'Thanh toán'}
                </button>
              </li>
            ))}
          </ul>
        )}

        <h3 className="text-xl font-semibold text-[#6b705c] mb-2">✅ Đơn hàng đã thanh toán</h3>
        {paidOrders.length === 0 ? (
          <p className="text-[#8d7b68]">Chưa có đơn hàng đã thanh toán.</p>
        ) : (
          <ul className="space-y-3">
            {paidOrders.map(o => (
              <li key={o.id} className="border border-[#e4d4c3] rounded-xl p-4 bg-[#f0ebe3]">
                <p className="font-semibold text-[#6b4f4f]">
                  Đơn #{o.id.substring(0, 8)} - {o.totalAmount} VND
                </p>
                <p className="text-sm text-[#8d7b68]">Trạng thái: {o.status}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
