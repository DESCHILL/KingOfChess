import './App.css';
import { createBrowserRouter, Link, Outlet, RouterProvider, useNavigation } from "react-router-dom";
import { Landing } from './screens/Landing';
import { AuthProvider } from './components/AuthProvider';
import { SiteNav } from './components/SiteNav';

function RouteLayout() {
    const navigation = useNavigation();
    return <>{navigation.state !== "idle" && <p role="status" className="fixed top-0 inset-x-0 z-50 bg-emerald-700 text-white text-center py-2">Đang tải trang…</p>}<Outlet /></>;
}
function RouteLoading() {
    return <div className="app-shell"><SiteNav /><p role="status" className="text-center p-10">Đang tải trang…</p></div>;
}
function RouteError() {
    return <div className="app-shell"><SiteNav /><main className="max-w-lg mx-auto p-10 space-y-5">
        <h1 className="text-2xl font-bold">Không mở được trang</h1>
        <p role="alert">Hãy kiểm tra kết nối và tải lại trang để thử lại.</p>
        <button className="room-primary" onClick={() => window.location.reload()}>Tải lại trang</button>
        <Link className="block text-emerald-700" to="/">Về trang chủ</Link>
    </main></div>;
}
const router = createBrowserRouter([
    {
        Component: RouteLayout, ErrorBoundary: RouteError, HydrateFallback: RouteLoading,
        children: [
            { path: "/", element: <Landing /> },
            { path: "/game", lazy: async () => ({ Component: (await import('./screens/Game')).Game }) },
            { path: "/rooms", lazy: async () => ({ Component: (await import('./screens/Rooms')).Rooms }) },
            { path: "/computer", lazy: async () => ({ Component: (await import('./screens/Computer')).Computer }) },
            { path: "/account", lazy: async () => ({ Component: (await import('./screens/Account')).Account }) },
            { path: "/history", lazy: async () => ({ Component: (await import('./screens/History')).History }) },
        ],
    },
]);
function App() {
    return <AuthProvider><RouterProvider router={router}/></AuthProvider>;
}
export default App;
