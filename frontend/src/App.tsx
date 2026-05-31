import { FC } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import ParkingSpaces from './pages/ParkingSpaces';
import ChargingPiles from './pages/ChargingPiles';
import ChargingOrders from './pages/ChargingOrders';
import FaultReports from './pages/FaultReports';
import MaintenanceOrders from './pages/MaintenanceOrders';

const App: FC = () => {
  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="parking-spaces" element={<ParkingSpaces />} />
            <Route path="charging-piles" element={<ChargingPiles />} />
            <Route path="charging-orders" element={<ChargingOrders />} />
            <Route path="fault-reports" element={<FaultReports />} />
            <Route path="maintenance-orders" element={<MaintenanceOrders />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
