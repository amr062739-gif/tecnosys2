
import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { 
    LayoutDashboard, Package, ShoppingCart, Database, 
    FileBarChart, Settings as SettingsIcon, LogOut, Plus, Search, 
    Trash2, Printer, X, Edit2, ShieldCheck, DollarSign, TrendingUp, 
    AlertTriangle, ShoppingBag, ChevronRight, Save
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer
} from 'recharts';

// --- نظام التخزين المحلي المحسن ---
const Storage = {
    get: (key: string, def: any) => JSON.parse(localStorage.getItem(key) || JSON.stringify(def)),
    set: (key: string, val: any) => localStorage.setItem(key, JSON.stringify(val)),
    init: () => {
        if (!localStorage.getItem('pos_set')) {
            Storage.set('pos_set', {
                companyName: 'مؤسستي التجارية',
                currency: 'ريال',
                vatEnabled: true,
                vatPercent: 15,
                adminUsername: 'admin',
                adminPassword: 'admin'
            });
        }
    }
};
Storage.init();

// --- مكونات النظام ---

const Login = ({ onLogin }: any) => {
    const [un, setUn] = useState('');
    const [pw, setPw] = useState('');
    const settings = Storage.get('pos_set', {});

    const handle = (e: React.FormEvent) => {
        e.preventDefault();
        if (un === settings.adminUsername && pw === settings.adminPassword) {
            const user = { username: un, role: 'admin' };
            Storage.set('pos_auth', user);
            onLogin(user);
        } else {
            alert('بيانات الدخول غير صحيحة');
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg"><ShieldCheck size={32}/></div>
                    <h2 className="text-2xl font-bold">SmartPOS</h2>
                    <p className="text-slate-400">سجل الدخول للمتابعة</p>
                </div>
                <form onSubmit={handle} className="space-y-4">
                    <input type="text" placeholder="اسم المستخدم" className="w-full p-4 bg-slate-50 border rounded-xl outline-none" value={un} onChange={e=>setUn(e.target.value)} required />
                    <input type="password" placeholder="كلمة المرور" className="w-full p-4 bg-slate-50 border rounded-xl outline-none" value={pw} onChange={e=>setPw(e.target.value)} required />
                    <button className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg">دخول</button>
                </form>
            </div>
        </div>
    );
};

const POS = ({ products, settings, onUpdate }: any) => {
    const [cart, setCart] = useState<any[]>([]);
    const [cust, setCust] = useState('');
    const [search, setSearch] = useState('');
    const [inv, setInv] = useState<any>(null);

    const subTotal = cart.reduce((a, b) => a + (b.price * b.qty), 0);
    const vat = settings.vatEnabled ? (subTotal * settings.vatPercent / 100) : 0;
    const total = subTotal + vat;

    const add = (p: any) => {
        if (p.stock <= 0) return alert('نفذ المخزون');
        const ex = cart.find(x => x.id === p.id);
        if (ex) {
            if (ex.qty >= p.stock) return alert('تجاوزت المتاح');
            setCart(cart.map(x => x.id === p.id ? { ...x, qty: x.qty + 1 } : x));
        } else {
            setCart([...cart, { ...p, qty: 1 }]);
        }
    };

    const finish = () => {
        if (!cart.length) return;
        const newInv = {
            id: Date.now(),
            invNo: 'INV-' + Date.now().toString().slice(-5),
            customer: cust || 'عميل نقدي',
            date: new Date().toLocaleDateString('ar-EG'),
            items: cart, subTotal, vat, total
        };
        const upProd = products.map((p: any) => {
            const ci = cart.find(c => c.id === p.id);
            return ci ? { ...p, stock: p.stock - ci.qty } : p;
        });
        onUpdate([...Storage.get('pos_s', []), newInv], upProd);
        setInv(newInv); setCart([]); setCust('');
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-full">
            <div className="lg:w-2/3 flex flex-col gap-4">
                <div className="relative"><Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"/><input type="text" placeholder="بحث عن صنف..." className="w-full pr-12 pl-4 py-3 bg-white border rounded-2xl shadow-sm outline-none" value={search} onChange={e=>setSearch(e.target.value)}/></div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto custom-scroll pr-2">
                    {products.filter((p:any) => p.name.includes(search)).map((p:any) => (
                        <button key={p.id} onClick={() => add(p)} className="bg-white p-4 rounded-2xl border shadow-sm hover:border-blue-500 text-right">
                            <h4 className="font-bold text-sm mb-1">{p.name}</h4>
                            <p className="text-blue-600 font-bold">{p.price} {settings.currency}</p>
                            <p className="text-[10px] text-slate-400">المتوفر: {p.stock}</p>
                        </button>
                    ))}
                </div>
            </div>
            <div className="lg:w-1/3 bg-white rounded-3xl border shadow-lg flex flex-col overflow-hidden">
                <div className="p-4 bg-slate-50 border-b font-bold flex items-center justify-between"><span>الفاتورة</span><ShoppingCart size={18} className="text-blue-600"/></div>
                <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scroll">
                    <input type="text" placeholder="اسم العميل" className="w-full p-2 bg-slate-50 border rounded-lg text-sm mb-2" value={cust} onChange={e=>setCust(e.target.value)}/>
                    {cart.map(i => (
                        <div key={i.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-xl border">
                            <div className="flex-1"><h5 className="font-bold text-xs">{i.name}</h5><p className="text-[10px] text-slate-400">{i.qty} × {i.price}</p></div>
                            <button onClick={() => setCart(cart.filter(x => x.id !== i.id))} className="text-red-400 p-1"><Trash2 size={14}/></button>
                        </div>
                    ))}
                </div>
                <div className="p-6 bg-slate-50 border-t space-y-2">
                    <div className="flex justify-between text-xs font-bold"><span>المجموع:</span><span>{subTotal}</span></div>
                    {settings.vatEnabled && <div className="flex justify-between text-xs text-slate-400"><span>الضريبة:</span><span>{vat}</span></div>}
                    <div className="flex justify-between font-bold text-xl text-blue-600 border-t pt-2"><span>الصافي:</span><span>{total} {settings.currency}</span></div>
                    <button onClick={finish} disabled={!cart.length} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold mt-4 shadow-lg disabled:opacity-50">إتمام وطباعة</button>
                </div>
            </div>
            {inv && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 no-print">
                    <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
                        <div className="p-4 border-b flex justify-between font-bold"><h3>معاينة الفاتورة</h3><button onClick={() => setInv(null)}><X size={20}/></button></div>
                        <div className="p-8 font-mono text-xs text-center leading-relaxed">
                            <h2 className="text-xl font-bold">{settings.companyName}</h2>
                            <p>#{inv.invNo}</p>
                            <p>{inv.date}</p>
                            <div className="border-t border-b border-dashed my-4 py-2 text-right">
                                <p>العميل: {inv.customer}</p>
                            </div>
                            <table className="w-full mb-4">
                                <thead><tr className="border-b"><th className="text-right">الصنف</th><th>كم</th><th>إجمالي</th></tr></thead>
                                <tbody>{inv.items.map((it:any, k:number) => <tr key={k}><td className="text-right">{it.name}</td><td>{it.qty}</td><td>{it.qty * it.price}</td></tr>)}</tbody>
                            </table>
                            <div className="border-t border-dashed pt-2 font-bold flex justify-between text-lg"><span>الصافي:</span><span>{inv.total} {settings.currency}</span></div>
                        </div>
                        <div className="p-6 bg-slate-50"><button onClick={() => window.print()} className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"><Printer size={18}/> طباعة</button></div>
                    </div>
                </div>
            )}
        </div>
    );
};

const Dashboard = () => {
    const [user, setUser] = useState(Storage.get('pos_auth', null));
    const [tab, setTab] = useState('dashboard');
    const [settings, setSettings] = useState(Storage.get('pos_set', {}));
    const [products, setProducts] = useState(Storage.get('pos_p', []));
    const [sales, setSales] = useState(Storage.get('pos_s', []));

    if (!user) return <Login onLogin={setUser} />;

    const stats = {
        totalSales: sales.reduce((a: any, b: any) => a + b.total, 0),
        orders: sales.length,
        stockVal: products.reduce((a: any, b: any) => a + (b.stock * b.price), 0),
        low: products.filter((p: any) => p.stock <= 5).length
    };

    const menu = [
        { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
        { id: 'pos', label: 'المبيعات', icon: ShoppingCart },
        { id: 'warehouse', label: 'المخازن', icon: Database },
        { id: 'reports', label: 'التقارير', icon: FileBarChart },
        { id: 'settings', label: 'الإعدادات', icon: SettingsIcon },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50">
            <aside className="w-64 bg-slate-900 text-white flex flex-col no-print shrink-0">
                <div className="p-8 text-center border-b border-slate-800">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl mx-auto mb-3 flex items-center justify-center font-bold text-xl">P</div>
                    <h1 className="font-bold text-lg truncate">{settings.companyName}</h1>
                </div>
                <nav className="flex-1 py-4">
                    {menu.map(m => (
                        <button key={m.id} onClick={() => setTab(m.id)} className={`w-full flex items-center gap-3 px-8 py-4 transition-all ${tab === m.id ? 'bg-blue-600 text-white font-bold shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                            <m.icon size={20}/> <span>{m.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="p-6 border-t border-slate-800">
                    <button onClick={() => { Storage.set('pos_auth', null); setUser(null); }} className="w-full py-3 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 hover:text-white flex items-center justify-center gap-2"><LogOut size={18}/> خروج</button>
                </div>
            </aside>

            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white border-b flex items-center px-8 justify-between shadow-sm no-print">
                    <h2 className="font-bold text-xl">{menu.find(m => m.id === tab)?.label}</h2>
                    <div className="text-sm font-bold bg-blue-50 text-blue-600 px-4 py-1 rounded-full">{new Date().toLocaleDateString('ar-EG')}</div>
                </header>
                <div className="flex-1 overflow-y-auto p-8 no-print custom-scroll">
                    {tab === 'dashboard' && (
                        <div className="space-y-8 animate-in fade-in duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
                                    <div><p className="text-slate-400 text-xs font-bold mb-1 uppercase">إجمالي المبيعات</p><h4 className="text-2xl font-bold">{stats.totalSales.toLocaleString()}</h4></div>
                                    <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl"><DollarSign/></div>
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
                                    <div><p className="text-slate-400 text-xs font-bold mb-1 uppercase">الفواتير</p><h4 className="text-2xl font-bold">{stats.orders}</h4></div>
                                    <div className="bg-blue-100 text-blue-600 p-3 rounded-xl"><ShoppingCart/></div>
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
                                    <div><p className="text-slate-400 text-xs font-bold mb-1 uppercase">قيمة المخزون</p><h4 className="text-2xl font-bold">{stats.stockVal.toLocaleString()}</h4></div>
                                    <div className="bg-purple-100 text-purple-600 p-3 rounded-xl"><Database/></div>
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
                                    <div><p className="text-slate-400 text-xs font-bold mb-1 uppercase">نقص مخزون</p><h4 className="text-2xl font-bold text-red-500">{stats.low}</h4></div>
                                    <div className="bg-red-100 text-red-600 p-3 rounded-xl"><AlertTriangle/></div>
                                </div>
                            </div>
                            <div className="bg-white p-8 rounded-3xl border h-80 shadow-sm">
                                <h3 className="font-bold mb-6 flex items-center gap-2"><TrendingUp size={20} className="text-blue-600"/> نشاط المبيعات الأخير</h3>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={sales.slice(-7)}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9"/>
                                        <XAxis dataKey="invNo" hide />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {tab === 'pos' && <POS products={products} settings={settings} onUpdate={(s: any, p: any) => { setSales(s); setProducts(p); Storage.set('pos_s', s); Storage.set('pos_p', p); }} />}

                    {tab === 'warehouse' && (
                        <div className="bg-white rounded-3xl border shadow-sm p-8 space-y-6">
                            <div className="flex justify-between items-center"><h3 className="text-xl font-bold">إدارة المخزون</h3><button onClick={() => {
                                const name = prompt('اسم الصنف:');
                                const price = prompt('سعر البيع:');
                                const stock = prompt('الرصيد:');
                                if(name && price && stock) {
                                    const up = [...products, { id: Date.now(), name, price: +price, stock: +stock }];
                                    setProducts(up); Storage.set('pos_p', up);
                                }
                            }} className="bg-blue-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 font-bold"><Plus size={20}/> إضافة صنف</button></div>
                            <table className="w-full text-right border-collapse">
                                <thead className="bg-slate-50 border-b"><tr><th className="p-4">الصنف</th><th className="p-4 text-center">الرصيد</th><th className="p-4">السعر</th><th className="p-4 text-center">إجراء</th></tr></thead>
                                <tbody>
                                    {products.map((p: any) => (
                                        <tr key={p.id} className="border-b hover:bg-slate-50">
                                            <td className="p-4 font-bold">{p.name}</td>
                                            <td className="p-4 text-center"><span className={`px-2 py-1 rounded-lg text-xs font-bold ${p.stock <= 5 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>{p.stock}</span></td>
                                            <td className="p-4 font-bold">{p.price}</td>
                                            <td className="p-4 text-center flex justify-center gap-2">
                                                <button onClick={() => { if(confirm('حذف؟')) { const up = products.filter((x:any)=>x.id!==p.id); setProducts(up); Storage.set('pos_p', up); }}} className="text-red-500 hover:bg-red-50 p-2 rounded-lg"><Trash2 size={16}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {tab === 'reports' && (
                        <div className="bg-white rounded-3xl border shadow-sm p-8 space-y-6">
                            <h3 className="text-xl font-bold">سجل العمليات</h3>
                            <table className="w-full text-right">
                                <thead className="bg-slate-50 border-b"><tr><th className="p-4">الفاتورة</th><th className="p-4">التاريخ</th><th className="p-4">المبلغ</th><th className="p-4 text-center">إجراء</th></tr></thead>
                                <tbody>
                                    {sales.slice().reverse().map((s: any) => (
                                        <tr key={s.id} className="border-b hover:bg-slate-50">
                                            <td className="p-4 font-mono font-bold text-slate-500">{s.invNo}</td>
                                            <td className="p-4">{s.date}</td>
                                            <td className="p-4 text-blue-600 font-bold">{s.total}</td>
                                            <td className="p-4 text-center"><button onClick={() => { if(prompt('الرقم السري للحذف (1234):')==='1234') { const up = sales.filter((x:any)=>x.id!==s.id); setSales(up); Storage.set('pos_s', up); }}} className="text-red-500 p-2 rounded-lg hover:bg-red-50"><Trash2 size={16}/></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {tab === 'settings' && (
                        <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl border shadow-sm space-y-6">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-blue-600 border-b pb-4"><SettingsIcon/> إعدادات النظام</h3>
                            <div className="space-y-4">
                                <div><label className="block text-sm font-bold mb-1 text-slate-700">اسم المنشأة</label><input className="w-full p-4 bg-slate-50 border rounded-xl outline-none" value={settings.companyName} onChange={e=>setSettings({...settings, companyName: e.target.value})}/></div>
                                <div className="flex gap-4">
                                    <div className="flex-1"><label className="block text-sm font-bold mb-1 text-slate-700">العملة</label><input className="w-full p-4 bg-slate-50 border rounded-xl outline-none" value={settings.currency} onChange={e=>setSettings({...settings, currency: e.target.value})}/></div>
                                    <div className="flex-1"><label className="block text-sm font-bold mb-1 text-slate-700">الضريبة %</label><input type="number" className="w-full p-4 bg-slate-50 border rounded-xl outline-none" value={settings.vatPercent} onChange={e=>setSettings({...settings, vatPercent: +e.target.value})}/></div>
                                </div>
                                {/* Corrected: Added Save icon to imports above and usage here */}
                                <button onClick={() => { Storage.set('pos_set', settings); alert('تم الحفظ'); }} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2"><Save size={20}/> حفظ الإعدادات</button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<Dashboard />);
