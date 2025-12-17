import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function AdminOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    startDate: '',
    endDate: ''
  });
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    
    fetchOrders();
    fetchOrderStats();
  }, [page, filters.status, filters.search]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const params = {
        page,
        limit: 20,
        ...(filters.status && { status: filters.status }),
        ...(filters.search && { search: filters.search })
      };

      const response = await axios.get(`${API_URL}/orders`, {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });

      setOrders(response.data.data);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_URL}/orders/stats/summary`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(
        `${API_URL}/orders/${orderId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchOrders();
      fetchOrderStats();
      if (selectedOrder && selectedOrder._id === orderId) {
        const response = await axios.get(`${API_URL}/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSelectedOrder(response.data.data.order);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update order status');
    }
  };

  const viewOrderDetails = async (orderId) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_URL}/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedOrder(response.data.data.order);
      setShowDetailsModal(true);
    } catch (error) {
      alert('Failed to fetch order details');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
              <p className="text-sm text-gray-600">Manage and track customer orders</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => navigate('/admin/dashboard')} className="btn-secondary">
                ← Back to Dashboard
              </button>
              <button onClick={handleLogout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Statistics */}
      {stats && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
              <div className="text-sm font-medium text-gray-600">Total Orders</div>
              <div className="text-3xl font-bold text-blue-600">{stats.total || 0}</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
              <div className="text-sm font-medium text-gray-600">Pending</div>
              <div className="text-3xl font-bold text-yellow-600">{stats.byStatus?.pending || 0}</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
              <div className="text-sm font-medium text-gray-600">Processing</div>
              <div className="text-3xl font-bold text-purple-600">{stats.byStatus?.processing || 0}</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
              <div className="text-sm font-medium text-gray-600">Delivered</div>
              <div className="text-3xl font-bold text-green-600">{stats.byStatus?.delivered || 0}</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-primary-500">
              <div className="text-sm font-medium text-gray-600">Total Revenue</div>
              <div className="text-3xl font-bold text-primary-600">₹{stats.totalRevenue?.toLocaleString() || 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Search by order number, customer..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="min-w-[150px]">
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <button
              onClick={() => setFilters({ status: '', search: '', startDate: '', endDate: '' })}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="text-gray-500">Loading orders...</div>
            </div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-gray-500">No orders found</div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ordered</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delivery</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="font-mono text-sm font-medium text-gray-900">{order.orderNumber}</div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">{order.user?.firstName} {order.user?.lastName}</div>
                            <div className="text-gray-500 text-xs">{order.user?.email || 'Guest'}</div>
                            <div className="text-gray-400 text-xs">{order.shippingAddress?.city}, {order.shippingAddress?.state}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900">
                          <span className="bg-gray-100 px-2 py-1 rounded">{order.items?.length || 0} item(s)</span>
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-gray-900">
                          ₹{order.pricing?.total?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(order.payment?.status)}`}>
                              {order.payment?.status || 'pending'}
                            </span>
                            <div className="text-xs text-gray-500 capitalize">
                              {order.payment?.method === 'cod' ? 'COD' :
                               order.payment?.method === 'card' ? 'Card' :
                               order.payment?.method === 'upi' ? 'UPI' :
                               order.payment?.method || '-'}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                            className={`px-3 py-1 text-xs font-medium rounded-full border-0 cursor-pointer ${getStatusColor(order.status)}`}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div className="text-gray-900">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short'
                            })}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          {order.deliveryDate ? (
                            <div className={order.status === 'delivered' ? 'text-green-600' : 'text-gray-900'}>
                              {new Date(order.deliveryDate).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short'
                              })}
                              {order.status === 'delivered' && <span className="ml-1">✓</span>}
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <button
                            onClick={() => viewOrderDetails(order._id)}
                            className="text-primary-600 hover:text-primary-800 font-medium"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Page {page} of {totalPages}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-100"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {showDetailsModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Order Details</h2>
                  <p className="text-gray-600">Order #{selectedOrder.orderNumber}</p>
                </div>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Order Status Banner */}
              <div className={`mb-6 p-4 rounded-lg ${
                selectedOrder.status === 'delivered' ? 'bg-green-50 border border-green-200' :
                selectedOrder.status === 'cancelled' ? 'bg-red-50 border border-red-200' :
                selectedOrder.status === 'shipped' ? 'bg-purple-50 border border-purple-200' :
                selectedOrder.status === 'processing' ? 'bg-blue-50 border border-blue-200' :
                'bg-yellow-50 border border-yellow-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">
                      {selectedOrder.status === 'delivered' ? '✅' :
                       selectedOrder.status === 'cancelled' ? '❌' :
                       selectedOrder.status === 'shipped' ? '🚚' :
                       selectedOrder.status === 'processing' ? '⚙️' : '📦'}
                    </span>
                    <div>
                      <p className={`text-lg font-bold capitalize ${
                        selectedOrder.status === 'delivered' ? 'text-green-700' :
                        selectedOrder.status === 'cancelled' ? 'text-red-700' :
                        selectedOrder.status === 'shipped' ? 'text-purple-700' :
                        selectedOrder.status === 'processing' ? 'text-blue-700' :
                        'text-yellow-700'
                      }`}>
                        {selectedOrder.status}
                      </p>
                      <p className="text-sm text-gray-600">
                        Order placed on {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {selectedOrder.deliveryDate && (
                      <div>
                        <p className="text-xs text-gray-500">
                          {selectedOrder.status === 'delivered' ? 'Delivered On' : 'Expected Delivery'}
                        </p>
                        <p className="font-semibold text-gray-900">
                          {new Date(selectedOrder.deliveryDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">👤 Customer Information</h3>
                  <div className="text-sm text-gray-600 space-y-1 bg-gray-50 p-4 rounded-lg">
                    <p><span className="font-medium">Name:</span> {selectedOrder.user?.firstName} {selectedOrder.user?.lastName}</p>
                    <p><span className="font-medium">Email:</span> {selectedOrder.user?.email || 'N/A'}</p>
                    <p><span className="font-medium">Phone:</span> {selectedOrder.shippingAddress?.phone || 'N/A'}</p>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">💳 Payment Information</h3>
                  <div className="text-sm space-y-2 bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between">
                      <span className="font-medium">Method:</span>
                      <span className="capitalize">
                        {selectedOrder.payment?.method === 'cod' ? 'Cash on Delivery' :
                         selectedOrder.payment?.method === 'card' ? 'Credit/Debit Card' :
                         selectedOrder.payment?.method === 'upi' ? 'UPI' :
                         selectedOrder.payment?.method === 'netbanking' ? 'Net Banking' :
                         selectedOrder.payment?.method || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Status:</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(selectedOrder.payment?.status)}`}>
                        {selectedOrder.payment?.status || 'pending'}
                      </span>
                    </div>
                    {selectedOrder.payment?.transactionId && (
                      <div className="flex justify-between">
                        <span className="font-medium">Transaction ID:</span>
                        <span className="font-mono text-xs">{selectedOrder.payment.transactionId}</span>
                      </div>
                    )}
                    {selectedOrder.payment?.paidAt && (
                      <div className="flex justify-between">
                        <span className="font-medium">Paid On:</span>
                        <span>{new Date(selectedOrder.payment.paidAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-2">📍 Shipping Address</h3>
                <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-900">{selectedOrder.user?.firstName} {selectedOrder.user?.lastName}</p>
                  <p>{selectedOrder.shippingAddress?.addressLine1}</p>
                  {selectedOrder.shippingAddress?.addressLine2 && <p>{selectedOrder.shippingAddress.addressLine2}</p>}
                  <p>
                    {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                    {selectedOrder.shippingAddress?.pincode}
                  </p>
                  <p>{selectedOrder.shippingAddress?.country}</p>
                  {selectedOrder.shippingAddress?.phone && (
                    <p className="mt-2">📞 {selectedOrder.shippingAddress.phone}</p>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">🛍️ Order Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Product</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Size</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Quantity</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {selectedOrder.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              <img
                                src={item.image || item.product?.images?.[0] || 'https://via.placeholder.com/50'}
                                alt={item.name || item.product?.name}
                                className="w-12 h-12 object-cover rounded"
                              />
                              <div className="ml-3">
                                <div className="text-sm font-medium">{item.name || item.product?.name || 'Product'}</div>
                                <div className="text-xs text-gray-500">{item.product?.category}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">{item.size}</td>
                          <td className="px-4 py-3 text-sm">{item.quantity}</td>
                          <td className="px-4 py-3 text-sm">₹{item.price?.toLocaleString()}</td>
                          <td className="px-4 py-3 text-sm font-medium">
                            ₹{item.subtotal?.toLocaleString() || (item.price * item.quantity).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Order Timeline */}
              {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">📋 Order Timeline</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="space-y-4 relative">
                      <div className="absolute left-2 top-3 bottom-3 w-0.5 bg-gray-300"></div>
                      {selectedOrder.statusHistory.slice().reverse().map((history, idx) => (
                        <div key={idx} className="flex gap-4 relative">
                          <div className={`w-4 h-4 rounded-full border-2 z-10 ${
                            idx === 0 ? 'bg-primary-500 border-primary-500' : 'bg-white border-gray-300'
                          }`}></div>
                          <div className="flex-1 pb-2">
                            <p className="font-medium text-gray-900 capitalize">{history.status}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(history.timestamp).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                            {history.note && <p className="text-sm text-gray-600 mt-1">{history.note}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Cancellation Info */}
              {selectedOrder.status === 'cancelled' && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-medium text-red-700 mb-2">❌ Order Cancelled</h4>
                  {selectedOrder.cancelledAt && (
                    <p className="text-sm text-red-600">
                      Cancelled on: {new Date(selectedOrder.cancelledAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  )}
                  {selectedOrder.cancellationReason && (
                    <p className="text-sm text-red-600 mt-1">Reason: {selectedOrder.cancellationReason}</p>
                  )}
                </div>
              )}

              {/* Order Notes */}
              {selectedOrder.notes && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium text-yellow-700 mb-1">📝 Order Notes</h4>
                  <p className="text-sm text-yellow-600">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <div className="flex justify-end">
                  <div className="w-72 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-medium">₹{selectedOrder.pricing?.subtotal?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tax:</span>
                      <span className="font-medium">₹{selectedOrder.pricing?.tax?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping:</span>
                      <span className="font-medium">
                        {selectedOrder.pricing?.shippingCost === 0 ? 'FREE' : `₹${selectedOrder.pricing?.shippingCost?.toLocaleString() || 0}`}
                      </span>
                    </div>
                    {selectedOrder.pricing?.discount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount:</span>
                        <span>-₹{selectedOrder.pricing?.discount?.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span className="text-primary-600">₹{selectedOrder.pricing?.total?.toLocaleString() || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex gap-3 justify-between items-center border-t pt-4">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-gray-700">Update Status:</label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusUpdate(selectedOrder._id, e.target.value)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border ${getStatusColor(selectedOrder.status)}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrdersPage;
