import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { productAPI, tableAPI, orderAPI, reportAPI } from '../services/api';

const AdminDashboard = () => {
  // --- Product Form ---
  const { register, handleSubmit, reset, setValue } = useForm();
  const [selectedImage, setSelectedImage] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  // --- Table Form ---
  const { register: registerTable, handleSubmit: handleSubmitTable, reset: resetTable } = useForm();
  const [addingTable, setAddingTable] = useState(false);
  const [updatingTable, setUpdatingTable] = useState(null);

  // --- State ---
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [revenue, setRevenue] = useState(0);
  const [dailyCustomers, setDailyCustomers] = useState(0);
  const [expandedTable, setExpandedTable] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [pRes, tRes, oRes, rRes, cRes] = await Promise.all([
        productAPI.list(),
        tableAPI.list(),
        orderAPI.list(),
        reportAPI.dailyRevenue(today),
        reportAPI.dailyCustomers(today)
      ]);
      setProducts(pRes.data);
      setTables(tRes.data);
      setOrders(oRes.data);
      setRevenue(rRes.data);
      setDailyCustomers(cRes.data);
    } catch (error) {
      console.error('Load data error:', error);
    }
  };

  // ------------------- PRODUCT -------------------
  const onSubmitProduct = async (data) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("⚠️ Bạn chưa đăng nhập!");

      if (editingProduct) {
        // Cập nhật sản phẩm
        await productAPI.update(editingProduct, {
          name: data.name,
          description: data.description,
          price: Number(data.price),
        }, selectedImage);

        alert("✅ Cập nhật sản phẩm thành công!");
      } else {
        // Thêm sản phẩm mới
        await productAPI.create({
          name: data.name,
          description: data.description,
          price: Number(data.price),
        }, selectedImage);

        alert("✅ Thêm sản phẩm thành công!");
      }

      reset();
      setSelectedImage(null);
      setEditingProduct(null);
      loadData();
    } catch (error) {
      alert("❌ Lỗi: " + (error.response?.data?.message || error.message));
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product.id);
    setValue("name", product.name);
    setValue("price", product.price);
    setValue("description", product.description);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Xóa sản phẩm này?")) return;
    try {
      const token = localStorage.getItem("token");
      await productAPI.delete(id, { headers: { Authorization: `Bearer ${token}` } });
      alert("✅ Xóa sản phẩm thành công!");
      loadData();
    } catch (error) {
      alert("❌ Xóa thất bại: " + error.message);
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files[0]) setSelectedImage(e.target.files[0]);
  };

  // ------------------- TABLE -------------------
  const onSubmitTable = async (data) => {
    setAddingTable(true);
    try {
      const token = localStorage.getItem("token");
      await tableAPI.create(data, { headers: { Authorization: `Bearer ${token}` } });
      alert('✅ Thêm bàn thành công!');
      resetTable();
      loadData();
    } catch (error) {
      alert('❌ Thêm bàn thất bại: ' + error.message);
    }
    setAddingTable(false);
  };

  const deleteTable = async (id) => {
    if (!window.confirm('Xóa bàn này?')) return;
    try {
      const token = localStorage.getItem("token");
      await tableAPI.delete(id, { headers: { Authorization: `Bearer ${token}` } });
      alert('✅ Xóa bàn thành công!');
      loadData();
    } catch (error) {
      alert('❌ Xóa bàn thất bại: ' + error.message);
    }
  };

  const updateTableStatus = async (tableId, newStatus) => {
    setUpdatingTable(tableId);
    try {
      const token = localStorage.getItem("token");
      await tableAPI.update(tableId, newStatus, { headers: { Authorization: `Bearer ${token}` } });
      loadData();
    } catch (error) {
      alert('❌ Cập nhật thất bại: ' + error.message);
    }
    setUpdatingTable(null);
  };

  const toggleExpand = (tableId) => setExpandedTable(expandedTable === tableId ? null : tableId);
  const getOrderByTable = (tableId) => orders.filter(o => o.tableId === tableId && o.status !== 'PAID');

  // ------------------- UI -------------------
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* THỐNG KÊ */}
      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold">Doanh thu hôm nay</h2>
          <p className="text-2xl">{revenue.toLocaleString()} VND</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold">Số khách hàng hôm nay</h2>
          <p className="text-2xl">{dailyCustomers}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold">Số sản phẩm</h2>
          <p className="text-2xl">{products.length}</p>
        </div>
      </div>

      {/* --- LAYOUT 2 CỘT --- */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* --- CỘT TRÁI: PRODUCT --- */}
        <div>
          {/* FORM THÊM/SỬA SẢN PHẨM */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-4">{editingProduct ? "Cập nhật sản phẩm" : "Thêm sản phẩm"}</h2>
            <form onSubmit={handleSubmit(onSubmitProduct)} className="space-y-4">
              <input {...register('name', { required: true })} placeholder="Tên sản phẩm" className="w-full p-2 border rounded" />
              <input {...register('price', { required: true })} type="number" placeholder="Giá" className="w-full p-2 border rounded" />
              <textarea {...register('description')} placeholder="Mô tả" className="w-full p-2 border rounded" />
              <input type="file" accept="image/*" onChange={handleImageChange} className="w-full p-2 border rounded" />
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 text-white p-2 rounded">{editingProduct ? "Cập nhật" : "Thêm"}</button>
                {editingProduct && (
                  <button type="button" onClick={() => { reset(); setEditingProduct(null); setSelectedImage(null); }} className="bg-gray-400 text-white p-2 rounded">
                    Hủy
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* DANH SÁCH SẢN PHẨM */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Danh sách sản phẩm</h2>
            <ul className="space-y-2">
              {products.map(p => (
                <li key={p.id} className="bg-white p-4 rounded shadow flex items-center space-x-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-md overflow-hidden">
                    {p.imagePath ? <img src={`http://localhost:8080/${p.imagePath}`} alt={p.name} className="w-full h-full object-cover" /> : <span className="text-gray-500 text-xs">No Image</span>}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{p.name} - {p.price} VND</h3>
                    <p className="text-sm text-gray-600">{p.description}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => handleEditProduct(p)} className="bg-yellow-500 text-white px-2 py-1 rounded text-sm">Sửa</button>
                    <button onClick={() => deleteProduct(p.id)} className="bg-red-500 text-white px-2 py-1 rounded text-sm">Xóa</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* --- CỘT PHẢI: TABLE + ORDER --- */}
        <div>
          {/* FORM THÊM BÀN */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-4">Thêm bàn</h2>
            <form onSubmit={handleSubmitTable(onSubmitTable)} className="space-y-4">
              <input {...registerTable('number', { required: true })} type="number" placeholder="Số bàn" className="w-full p-2 border rounded" />
              <select {...registerTable('status')} className="w-full p-2 border rounded">
                <option value="EMPTY">EMPTY</option>
                <option value="OCCUPIED">OCCUPIED</option>
                <option value="PAID">PAID</option>
              </select>
              <button type="submit" disabled={addingTable} className="bg-green-600 text-white p-2 rounded disabled:bg-gray-400">{addingTable ? "Đang thêm..." : "Thêm bàn"}</button>
            </form>
          </div>

          {/* DANH SÁCH BÀN */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Danh sách bàn & Đơn hàng</h2>
            <ul className="space-y-2">
              {tables.map(t => {
                const ordersForTable = getOrderByTable(t.id);
                return (
                  <li key={t.id} className="bg-white p-4 rounded shadow">
                    <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleExpand(t.id)}>
                      <div>
                        <h3 className="font-semibold">Bàn {t.number}</h3>
                        <p>
                          Trạng thái: 
                          <span className={`px-2 py-1 rounded text-sm ${
                            t.status.trim().toUpperCase() === 'EMPTY' ? 'bg-green-200' 
                            : t.status.trim().toUpperCase() === 'OCCUPIED' ? 'bg-yellow-200' 
                            : 'bg-red-200'
                          }`}>
                            {t.status.trim()}
                          </span>
                        </p>
                        {ordersForTable.length > 0 && <p className="text-sm text-gray-600">Đơn hàng: {ordersForTable.length}</p>}
                      </div>
                      <button className="text-blue-600 hover:underline">
                        {expandedTable === t.id ? 'Ẩn' : 'Chi tiết'}
                      </button>
                    </div>

                    {expandedTable === t.id && ordersForTable.length > 0 && (
                      <div className="mt-3 border-t pt-2">
                        {ordersForTable.map(o => (
                          <div key={o.id} className="mb-2 p-2 bg-gray-50 rounded">
                            <p className="font-semibold text-sm">Đơn {o.id.substring(0, 8)} - {o.totalAmount} VND</p>
                            <ul className="ml-4 list-disc text-sm">
                              {o.items.map((i, idx) => (
                                <li key={idx}>{i.productName} × {i.quantity}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => updateTableStatus(t.id, 'EMPTY')} disabled={updatingTable === t.id} className="bg-green-500 text-white px-3 py-1 rounded disabled:bg-gray-400">Empty</button>
                      <button onClick={() => updateTableStatus(t.id, 'OCCUPIED')} disabled={updatingTable === t.id} className="bg-yellow-500 text-white px-3 py-1 rounded disabled:bg-gray-400">Occupied</button>
                      <button onClick={() => updateTableStatus(t.id, 'PAID')} disabled={updatingTable === t.id} className="bg-red-500 text-white px-3 py-1 rounded disabled:bg-gray-400">Paid</button>
                      <button onClick={() => deleteTable(t.id)} className="bg-gray-700 text-white px-3 py-1 rounded">Xóa bàn</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
