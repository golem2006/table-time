import React, { createContext, useState, useContext } from 'react';

// 1. Создаем контекст
const AuthContext = createContext();

// 2. Создаем компонент-провайдер
export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState(false);
  const [tableName, setTableName] = useState(false); // Выбранное расписание
  const [schedule, setSchedule] = useState([]);
  const [scheduleId, setScheduleID] = useState([]);
  const [groups, setGroups] = useState([]);
  const [redacting, setRedacting] = useState(null);
  const [redactinfo, setRedactinfo] = useState(null);
  const [cabinets, setCabinets] = useState(null);
  const [subjects, setSubjects] = useState(null);
  const [teachers, setTeachers] = useState(null);
  const [allowAccess, setAllowAccess] = useState(false);

  // Функция, которую мы будем передавать через контекст
  const handleLogout = () => {
    // Функция выхода из системы
    localStorage.removeItem('nickname');
    localStorage.removeItem('password');
    localStorage.removeItem('userID');
    localStorage.removeItem('scheduleId');
    localStorage.removeItem('status');
    localStorage.removeItem('showOneGroup');
    localStorage.removeItem('group');
    setIsLoggedIn(false);
    setTableName(false);
    setSchedule([]);
    setScheduleID([]);
    setGroups([]);
    setUserId(null);
    setCabinets(null);
    setSubjects(null);
    setTeachers(null);
  };

  // Значение, которое будет доступно всем компонентам-потребителям
  const value = {
    isLoggedIn, setIsLoggedIn,
    userId, setUserId,
    handleLogout,
    tableName, setTableName,
    schedule, setSchedule,
    scheduleId, setScheduleID,
    groups, setGroups,
    redacting, setRedacting,
    redactinfo, setRedactinfo,
    cabinets, setCabinets,
    subjects, setSubjects,
    teachers, setTeachers,
    allowAccess, setAllowAccess,
  };

  return (
    <AuthContext.Provider value={value}>
      {children} {/* Здесь будут рендериться дочерние компоненты */}
    </AuthContext.Provider>
  );
};

// 3. Создаем хук для удобного использования контекста
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return context;
};