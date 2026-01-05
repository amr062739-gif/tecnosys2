
import React, { useState, useEffect, useMemo } from 'react';
import { StorageService } from './store';
import { Product, Sale, SaleItem, Purchase, AppSettings, User, TabType } from './types';
import { 
  LayoutDashboard, Package, ShoppingCart, ShoppingBag, Database, 
  FileBarChart, Settings as SettingsIcon, LogOut, Plus, Search, 
  Trash2, Printer, X, Edit2, Check, Calendar, User as UserIcon, 
  DollarSign, ShieldAlert, TrendingUp, AlertTriangle, TrendingDown,
  Percent, ShieldCheck, UserPlus, Save
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';

// --- مكوّن تسجيل الدخول ---
const LoginView = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const settings = StorageService.getSettings();
    const users = StorageService.getUsers();
    if (username === settings.adminUsername && password === settings.adminPassword) {
      const admin: User = { id: 'admin-root', username, password, role: 'admin' };
      StorageService.setCurrentUser(admin);
      onLogin(admin);
    } else {
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        StorageService.setCurrentUser(user);
        onLogin(user);
      } else {
        setError('خطأ في البيانات');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
            <ShieldCheck className="text-white" size={40} />
          </div>
          <h1 className="text-2xl font-bold">تسجيل الدخول</h1>
          <p className="text-gray-400">نظام SmartPOS المتكامل</p>
        </div>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-center font-bold">{error}</div>}
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="text" placeholder="اسم المستخدم" className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={username} onChange={e => setUsername(e.target.value)} required />
          <input type="password" placeholder="كلمة المرور" className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={password} onChange={e => setPassword(e.target.value)} required />
          <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all">دخول</button>
        </form>
      </div>
    </div>
  );
};

// --- مكوّن الرئيسية ---
const DashboardView = () => {
  const sales = StorageService.getSales();
  const products = StorageService.getProducts();
  const settings = StorageService.getSettings();
  const totalAmount = sales.reduce((a, b) => a + b.grandTotal, 0);
  const stockVal = products.reduce((a, b) => a + (b.stock * b.price), 0);

  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      return { 
        name: d.toLocaleDateString('ar-EG', { weekday: 'short' }), 
        val: sales.filter(s => s.date === ds).reduce((a, b) => a + b.grandTotal, 0) 
      };
    }).reverse();
  }, [sales]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div><p className="text-gray-400 text-sm">المبيعات</p><h4 className="text-xl font-bold">{totalAmount.toLocaleString()}</h4></div>
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl"><DollarSign /></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div><p className="text-gray-400 text-sm">الفواتير</p><h4 className="text-xl font-bold">{sales.length}</h4></div>
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><ShoppingCart /></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div><p className="text-gray-400 text-sm">الأصناف</p><h4 className="text-xl font-bold">{products.length}</h4></div>
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><Package /></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div><p className="text-gray-400 text-sm">قيمة المخزون</p><h4 className="text-xl font-bold">{stockVal.toLocaleString()}</h4></div>
          <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Database /></div>
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm h-80">
        <h3 className="font-bold mb-4">نشاط المبيعات</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={last7Days}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="val" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// --- مكوّن تكويد الأصناف ---
const ProductsView = () => {
  const [products, setProducts] = useState<Product[]>(StorageService.getProducts());
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<Product | null>(null);
  const [form, setForm] = useState({ code: '', name: '', price: 0, stock: 0 });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    let up;
    if (edit) up = products.map(p => p.id === edit.id ? { ...p, ...form } : p);
    else up = [...products, { ...form, id: Date.now().toString() }];
    StorageService.saveProducts(up);
    setProducts(up);
    setModal(false);
    setEdit(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-xl">تكويد الأصناف</h3>
        <button onClick={() => {setForm({code:'',name:'',price:0,stock:0}); setEdit(null); setModal(true)}} className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2"><Plus size={18}/> إضافة صنف</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border">
        <table className="w-full text-right">
          <thead className="bg-gray-50 border-b">
            <tr><th className="p-4">الكود</th><th className="p-4">الاسم</th><th className="p-4">السعر</th><th className="p-4">الرصيد</th><th className="p-4 text-center">إجراء</th></tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-mono">{p.code}</td>
                <td className="p-4 font-bold">{p.name}</td>
                <td className="p-4">{p.price.toLocaleString()}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-lg text-xs font-bold ${p.stock < 5 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>{p.stock}</span></td>
                <td className="p-4 flex justify-center gap-2">
                  <button onClick={() => {setEdit(p); setForm(p); setModal(true)}} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg"><Edit2 size={16}/></button>
                  <button onClick={() => {if(confirm('حذف؟')){const up=products.filter(x=>x.id!==p.id); StorageService.saveProducts(up); setProducts(up)}}} className="text-red-600 hover:bg-red-50 p-2 rounded-lg"><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={save} className="bg-white p-8 rounded-3xl w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="font-bold text-xl mb-4">{edit ? 'تعديل' : 'إضافة'} صنف</h3>
            <input type="text" placeholder="الكود" className="w-full p-3 border rounded-xl" value={form.code} onChange={e=>setForm({...form, code: e.target.value})} required />
            <input type="text" placeholder="الاسم" className="w-full p-3 border rounded-xl" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} required />
            <input type="number" placeholder="السعر" className="w-full p-3 border rounded-xl" value={form.price} onChange={e=>setForm({...form, price: +e.target.value})} required />
            {!edit && <input type="number" placeholder="الرصيد الافتتاحي" className="w-full p-3 border rounded-xl" value={form.stock} onChange={e=>setForm({...form, stock: +e.target.value})} required />}
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold">حفظ</button>
              <button type="button" onClick={()=>setModal(false)} className="px-6 py-3 bg-gray-100 rounded-xl">إلغاء</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

// --- مكوّن المبيعات (الأساسي) ---
const SalesView = ({ settings }: { settings: AppSettings }) => {
  const [products, setProducts] = useState(StorageService.getProducts());
  const [sales, setSales] = useState(StorageService.getSales());
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [customer, setCustomer] = useState('');
  const [search, setSearch] = useState('');
  const [inv, setInv] = useState<Sale | null>(null);

  const total = cart.reduce((a, b) => a + b.total, 0);
  const vat = settings.vatEnabled ? (total * settings.vatPercent / 100) : 0;
  const grandTotal = total + vat;

  const addToCart = (p: Product) => {
    if (p.stock <= 0) return alert('نفذ المخزون');
    const ex = cart.find(i => i.productId === p.id);
    if (ex) {
      if (ex.quantity >= p.stock) return alert('تجاوزت المتاح');
      setCart(cart.map(i => i.productId === p.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity+1)*p.price } : i));
    } else {
      setCart([...cart, { productId: p.id, name: p.name, quantity: 1, price: p.price, vat: 0, total: p.price }]);
    }
  };

  const finalize = () => {
    if (!cart.length) return;
    const user = StorageService.getCurrentUser();
    const newSale: Sale = {
      id: Date.now().toString(),
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      customerName: customer || 'عميل نقدي',
      sellerId: user?.id || 'admin',
      sellerName: user?.username || 'admin',
      date: new Date().toISOString().split('T')[0],
      items: cart,
      subTotal: total,
      vatTotal: vat,
      grandTotal: grandTotal
    };
    const upS = [...sales, newSale];
    const upP = products.map(p => {
      const ci = cart.find(c => c.productId === p.id);
      return ci ? { ...p, stock: p.stock - ci.quantity } : p;
    });
    StorageService.saveSales(upS);
    StorageService.saveProducts(upP);
    setSales(upS);
    setProducts(upP);
    setInv(newSale);
    setCart([]);
    setCustomer('');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[500px]">
      <div className="lg:w-2/3 flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18}/>
          <input type="text" placeholder="بحث عن صنف..." className="w-full pr-10 pl-4 py-3 bg-white border rounded-2xl shadow-sm outline-none" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto">
          {products.filter(p => p.name.includes(search) || p.code.includes(search)).map(p => (
            <button key={p.id} onClick={()=>addToCart(p)} className="bg-white p-4 rounded-2xl border hover:border-blue-500 hover:shadow-md transition-all text-right">
              <h4 className="font-bold text-sm h-8 overflow-hidden">{p.name}</h4>
              <p className="text-blue-600 font-bold mt-2">{p.price} {settings.currency}</p>
              <p className="text-[10px] text-gray-400">المخزن: {p.stock}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="lg:w-1/3 bg-white rounded-3xl border shadow-xl flex flex-col overflow-hidden">
        <div className="p-4 bg-gray-50 border-b font-bold flex items-center gap-2"><ShoppingCart size={18} className="text-blue-600"/> الفاتورة الحالية</div>
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          <input type="text" placeholder="اسم العميل" className="w-full p-2 bg-gray-50 border rounded-lg text-sm mb-2" value={customer} onChange={e=>setCustomer(e.target.value)}/>
          {cart.map(i => (
            <div key={i.productId} className="flex justify-between items-center p-2 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex-1"><h5 className="font-bold text-xs">{i.name}</h5><p className="text-[10px] text-gray-400">{i.quantity} × {i.price}</p></div>
              <div className="font-bold text-blue-600 text-sm">{i.total}</div>
              <button onClick={()=>setCart(cart.filter(x=>x.productId!==i.productId))} className="mr-2 text-red-400"><Trash2 size={14}/></button>
            </div>
          ))}
        </div>
        <div className="p-6 bg-gray-50 border-t space-y-2">
          <div className="flex justify-between text-xs"><span>الإجمالي:</span><span>{total}</span></div>
          {settings.vatEnabled && <div className="flex justify-between text-xs"><span>الضريبة ({settings.vatPercent}%):</span><span>{vat}</span></div>}
          <div className="flex justify-between font-bold text-xl text-blue-600 border-t pt-2"><span>الصافي:</span><span>{grandTotal}</span></div>
          <button onClick={finalize} disabled={!cart.length} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold mt-4 disabled:opacity-50">إتمام وطباعة</button>
        </div>
      </div>
      {inv && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-4 border-b flex justify-between bg-gray-50"><h3 className="font-bold">معاينة الفاتورة</h3><button onClick={()=>setInv(null)}><X size={20}/></button></div>
            <div className="p-8 font-mono text-xs text-center leading-relaxed">
              <h2 className="text-xl font-bold">{settings.companyName}</h2>
              <p>رقم الفاتورة: {inv.invoiceNumber}</p>
              <p>التاريخ: {inv.date}</p>
              <div className="border-t border-b border-dashed my-4 py-2 text-right"><p>العميل: {inv.customerName}</p><p>البائع: {inv.sellerName}</p></div>
              <table className="w-full mb-4">
                <thead><tr className="border-b"><th className="text-right">الصنف</th><th>كمية</th><th>سعر</th></tr></thead>
                <tbody>{inv.items.map((i,k)=><tr key={k}><td className="text-right">{i.name}</td><td>{i.quantity}</td><td>{i.total}</td></tr>)}</tbody>
              </table>
              <div className="border-t pt-2 space-y-1 text-right">
                <div className="flex justify-between"><span>الإجمالي:</span><span>{inv.subTotal}</span></div>
                {settings.vatEnabled && <div className="flex justify-between"><span>الضريبة:</span><span>{inv.vatTotal}</span></div>}
                <div className="flex justify-between font-bold text-lg pt-1 border-t"><span>الصافي:</span><span>{inv.grandTotal} {settings.currency}</span></div>
              </div>
            </div>
            <div className="p-6"><button onClick={()=>window.print()} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"><Printer size={18}/> طباعة</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- المكوّن الرئيسي للتطبيق ---
const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(StorageService.getCurrentUser());
  const [tab, setTab] = useState<TabType>('dashboard');
  const [settings, setSettings] = useState<AppSettings>(StorageService.getSettings());

  if (!user) return <LoginView onLogin={setUser} />;

  const menu = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'products', label: 'الأصناف', icon: Package },
    { id: 'purchases', label: 'المشتريات', icon: ShoppingBag },
    { id: 'sales', label: 'المبيعات', icon: ShoppingCart },
    { id: 'warehouse', label: 'المخازن', icon: Database },
    { id: 'reports', label: 'التقارير', icon: FileBarChart },
    { id: 'settings', label: 'الإعدادات', icon: SettingsIcon },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="w-64 bg-slate-900 text-white flex flex-col no-print shrink-0">
        <div className="p-8 text-center border-b border-slate-800">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center font-bold text-2xl shadow-lg">POS</div>
          <h1 className="font-bold text-lg truncate">{settings.companyName}</h1>
          <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">{user.username}</p>
        </div>
        <nav className="flex-1 py-6 overflow-y-auto">
          {menu.map(m => (
            <button key={m.id} onClick={()=>setTab(m.id as TabType)} className={`w-full flex items-center gap-3 px-8 py-4 transition-all ${tab===m.id ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
              <m.icon size={20}/> <span>{m.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-6 border-t border-slate-800">
          <button onClick={()=>{StorageService.setCurrentUser(null); setUser(null)}} className="w-full flex items-center justify-center gap-2 py-3 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all"><LogOut size={18}/> خروج</button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center px-8 justify-between no-print shadow-sm">
          <h2 className="font-bold text-xl text-slate-800">{menu.find(m=>m.id===tab)?.label}</h2>
          <div className="bg-blue-50 text-blue-600 px-4 py-1 rounded-full text-xs font-bold">{new Date().toLocaleDateString('ar-EG')}</div>
        </header>
        <div className="flex-1 overflow-y-auto p-8 no-print">
          {tab === 'dashboard' && <DashboardView />}
          {tab === 'products' && <ProductsView />}
          {tab === 'sales' && <SalesView settings={settings} />}
          {tab === 'warehouse' && <div className="p-8 text-center text-gray-400 italic bg-white rounded-3xl border border-dashed">سيتم توفير جرد مفصل هنا قريباً...</div>}
          {tab === 'reports' && <div className="p-8 text-center text-gray-400 italic bg-white rounded-3xl border border-dashed">لوحة تحليلات متقدمة قيد التطوير...</div>}
          {tab === 'settings' && <div className="p-8 text-center text-gray-400 italic bg-white rounded-3xl border border-dashed">لوحة التحكم في إعدادات النظام...</div>}
        </div>
      </main>
    </div>
  );
};

export default App;
