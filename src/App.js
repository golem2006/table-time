import React, { useState, useEffect, useRef, useCallback  } from 'react';
import Mark from 'mark.js';
import { BrowserRouter as Router, Route, Link, Routes, useLocation, useParams, useNavigate  } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarAlt, faBell, faUserClock, faChartBar, faChalkboard, faPrint, faUsers, faBook, faUser, faBuilding, faTags, faAngleDown, faSearch, faTimesCircle, faPlus, faBurger, faClose, faDoorOpen, faTrash, faPerson, faCopy } from '@fortawesome/free-solid-svg-icons';
import { library } from '@fortawesome/fontawesome-svg-core';
import { faCalendarAlt as farCalendarAlt, faBell as farBell } from '@fortawesome/free-regular-svg-icons';

import { useAuth } from './AuthContext';

import './styles/bootstrap.css';
import './styles/styles.css';

import Schedules from './pages/Scheudles.js';

import Lessons from './components/Lessons.js';

import {regFetch, addSchedule, getUserSchedules, getGroups, addGroup, editGroup, addItem, getItem, editItem, editSchedule} from './fetchFunctions.js';

library.add(faCalendarAlt, farCalendarAlt, faBell, farBell, faUserClock, faChartBar, faChalkboard, faPrint, faUsers, faBook, faUser, faBuilding, faTags, faAngleDown, faSearch, faTimesCircle, faPlus, faBurger, faClose, faDoorOpen, faTrash, faPerson, faCopy);



function Bells() {
  return (
    <div>
      <h2>Звонки</h2>
      <p>Содержимое страницы звонков (заглушка)</p>
    </div>
  );
}

function WorkTimes() {
  return (
    <div>
      <h2>Рабочее время</h2>
      <p>Содержимое страницы рабочего времени (заглушка)</p>
    </div>
  );
}





const PrintSchedule = () => {
  const { scheduleId, groups, setGroups } = useAuth();
  const [teachersSchedule, setTeachersSchedule] = useState([]); // Состояние для расписания преподавателей
  const [isLoadingGroups, setIsLoadingGroups] = useState(true); // Состояние загрузки
  const [isShowOneGroup, setIsShowOneGroup] = useState([]);
  const [displayMode, setDisplayMode] = useState('groups');
  const showOneGroup = useRef(null);

  const location = useLocation();

  // Загрузка данных групп
    useEffect(() => {
      // console.log(scheduleId);

      const savedValue = localStorage.getItem('showOneGroup');
      // console.log(isShowOneGroup);
      if (savedValue === 'true') {
        setIsShowOneGroup(true);
      } else {
        setIsShowOneGroup(false);
      }
      // console.log(localStorage.getItem('group'));
      // console.log(localStorage.getItem('showOneGroup'));
        async function fetchGroupsData() {
            setIsLoadingGroups(true);
            let params = new URLSearchParams(document.location.search);
            let key = params.get('key');
            try {
                if (!scheduleId && key != null) {
                    console.warn("scheduleId не доступен. Не загружаем группы.");
                    setGroups([]);
                    setIsLoadingGroups(false);
                    return;
                }
                // console.log(scheduleId);

                const response = await getGroups(scheduleId, key); // Либо scheduleId - null, либо key
                const parsedGroups = JSON.parse(response.groups);
                setGroups(parsedGroups);
                setIsLoadingGroups(false);

                // После загрузки групп создаем расписание преподавателей
                createTeachersSchedule(parsedGroups);

            } catch (error) {
                console.error("Ошибка при получении групп:", error);
                setGroups([]);
                setIsLoadingGroups(false);
            }
        }

        fetchGroupsData();
    }, [location]);

    // Функция для создания расписания преподавателей
    const createTeachersSchedule = (groupsData) => {
        const teachersMap = {};

        groupsData.forEach(group => {
            group.days.forEach((dayLessons, dayIndex) => {
                dayLessons.forEach((lesson, lessonIndex) => {
                    if (lesson && lesson.teachers && lesson.teachers.length > 0) {
                        lesson.teachers.forEach(teacher => {
                            if (!teachersMap[teacher]) {
                                teachersMap[teacher] = {
                                    title: teacher,
                                    days: Array.from({ length: 6 }, () => Array(6).fill(""))
                                };
                            }

                            teachersMap[teacher].days[dayIndex][lessonIndex] = {
                                title: lesson.title,
                                group: group.title,
                                cabinets: lesson.cabinets || []
                            };
                        });
                    }
                });
            });
        });

        //console.log(teachersMap);
        
        const teachersArray = Object.values(teachersMap);
        setTeachersSchedule(teachersArray);
        //console.log(teachersArray);
    };

    // Функция для переключения режима отображения
    const toggleDisplayMode = () => {
        setDisplayMode(prevMode => prevMode === 'groups' ? 'teachers' : 'groups');
    };


    // Функция для рендеринга ячейки
    const renderPrintCell = (lessonData) => {
      //console.log(lessonData);
        if (!lessonData || lessonData === "") {
            return <div className="cell empty"></div>;
        }

        if (displayMode === 'groups') {
            return (
                <div className="cell lesson">
                    <div className="lesson-title">{lessonData.title}</div>
                    <div className="lesson-cabinets">{lessonData.cabinets.join(', ')}</div>
                </div>
            );
        } else {
            return (
                <div className="cell lesson">
                    <div className="lesson-title">{lessonData.title}</div>
                    <div className="lesson-group">{lessonData.group}</div>
                </div>
            );
        }
    };

    // Функция для рендеринга таблицы
    const renderTable = (scheduleData, setIsShowOneGroup) => {
      // console.log(scheduleData);
        // Заголовки дней недели
        const weekDays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

        // Заголовки уроков (1-6)
        const lessonNumbers = Array.from({ length: 6 }, (_, i) => i + 1);

        const repeatedLessonNumbers = [];

        function showOneGroupHandle(e) {
          const newValue = e.target.checked;
          setIsShowOneGroup(newValue);
          // console.log(newValue.toString());
          localStorage.setItem('showOneGroup', newValue.toString());
        }

        for (let i = 0; i < 6; i++) {
          repeatedLessonNumbers.push(...lessonNumbers);
        }

         return (
          <>
          { localStorage.getItem('status') == 'student' && (
            <div>
              <label htmlFor='showOneGroup'>Показывать только мою группу: </label>
              <input checked={isShowOneGroup} type='checkbox' ref={ showOneGroup } id='showOneGroup' onChange={showOneGroupHandle}/>
            </div>
          )}
          
            <div className="schedule-table">
  {scheduleData.length > 0 ? (
    <>
      {/* Верхняя строка с днями недели и номерами уроков */}
      <div className="table-row header-row">
        {/* Пустая ячейка в левом верхнем углу */}
        <div className="header-cell empty"></div>
        
        {/* Заголовки дней недели */}
        {weekDays.map((day, index) => (
          <div key={`day-${index}`} className="header-cell day">
            {day}
          </div>
        ))}
      </div>
      
      <div className="table-row header-row numbers">
        {/* Заголовки номеров уроков */}
        {repeatedLessonNumbers.map((number, index) => (
          <div key={`lesson-${index}`} className="header-cell lesson-number">
            {number}
          </div>
        ))}
      </div>

      {/* Строки для каждой группы/преподавателя */}
      <div className='table-row-row'>
        {scheduleData
          .filter(item => {
            const selectedGroup = localStorage.getItem('group');
            const showOneGroupEnabled = localStorage.getItem('showOneGroup') === 'true';
            
            // Если группа не выбрана или флажок выключен или режим вывода не группы, показываем все
            if (!selectedGroup || !showOneGroupEnabled || displayMode !== 'groups') {
              return true;
            }
            
            // Иначе показываем только выбранную группу
            return item.title === selectedGroup;
          })
          .map((item, itemIndex) => (
            <div key={`item-row-${itemIndex}`} className="table-row ahh">
              {/* Заголовок группы/преподавателя */}
              <div className="row-header group-teacher">{item.title}</div>

              {/* Таблица с днями и уроками */}
              {item.days.map((dayLessons, dayIndex) => (
                dayLessons.map((lesson, lessonIndex) => (
                  <div
                    key={`item-${itemIndex}-day-${dayIndex}-lesson-${lessonIndex}`}
                    className={`cell ${(lessonIndex + 1) % 6 === 0 ? 'separator' : ''}`}
                  >
                    {renderPrintCell(lesson)}
                  </div>
                ))
              ))}
            </div>
          ))}
      </div>
    </>
  ) : (
    <div>Нет данных. Выбирите расписание</div>
  )}
</div>
</>
         )}

    // Основной рендер компонента
    return (
         <div className="print-schedule-container" id='table'>
            <h1>Расписание</h1>
            {/* Кнопка для переключения режима отображения */}
            <button onClick={toggleDisplayMode} className="btn text" data-v-49f5f391>
                {displayMode === 'groups' ? 'Расписание преподавателей' : 'Расписание групп'}
            </button>
            <button onClick={() => {window.print()}} className="btn text" data-v-49f5f391>
                Печать
            </button>
            {/* Индикатор загрузки */}
            {isLoadingGroups ? (
                <p>Загрузка расписания...</p>
            ) : (
                <>
                    {/* Таблица расписания */}
                    {renderTable(displayMode === 'groups' ? groups : teachersSchedule, setIsShowOneGroup)}
                </>
            )}
        </div>
    );
  };

function Groups({ setIsAddModalOpen }) {
  const { groups, setGroups, scheduleId, redacting, setRedacting } = useAuth();

  const location = useLocation();
  useEffect(() => {
    async function fetchData() {
      try {
        const response = await getGroups(scheduleId, null);
        if (response.groups === "Нет назначенных групп") {
          setGroups(null); // Устанавливаем значение null, если группа отсутствует
        } else {
          const parsedData = JSON.parse(response.groups); // Парсим полученные данные
          setGroups(parsedData); // Сохраняем распарсенные данные
        }
      } catch (error) {
        console.error("Ошибка при получении расписания:", error);
        // Обработайте ошибку соответствующим образом
      }
    }
    if (!groups) {
      fetchData();
    }
  }, [location]);

  const redactingModal = (index, title) => {
    setRedacting({
      index: index,
      title: title
    });
    setIsAddModalOpen(true);
  }

  return (
    <div className="b-data-table-wrap">
      <div className="b-data-table hovered">
        <div className="tr table-header sticky">
          <div className="th">
            <div className="text-overflow">Название</div>
          </div>
          <div className="th">
            <div className="text-overflow">Количество учащихся</div>
          </div>
        </div>
        <div className="table-body">
          {groups && Array.isArray(groups) &&
          groups.length > 0 ? (
            groups.map((group, index) => (
              <Link key={index} onClick={() => redactingModal(index, group.title)}>
                <div className="tr">
                  <div className="td">
                    <div className="text-overflow">{group.title}</div>
                  </div>
                  <div className="td">
                    <div className="text-overflow">{group.studentsCount}</div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
                <p>Выберите расписание и добавьте группы</p>
              )}
            
        </div>
      </div>
    </div>
  );
}

function Subjects({ setIsAddModalOpen }) {
  const { setRedacting, subjects, setSubjects } = useAuth();

  const location = useLocation();

  useEffect(() => {
    // console.log('useEffect сработал, текущий путь:', location.pathname);

    if (location.pathname === "/subjects") {
      async function fetchData() {
        try {
          const response = await getItem(localStorage.getItem('userID'), 'subjects');
          //console.log(JSON.parse(response.item));
          if (response.item === '') {
            setSubjects(null);
          } else {
            setSubjects(JSON.parse(response.item));
          }
          //console.log(subjects);
        } catch (error) {
          console.error("Ошибка при получении предметов:", error);
          // Обработайте ошибку соответствующим образом
        }
      }
      if (!subjects) {
        fetchData();
      }
    }
  }, [location]);

  const redactingModal = (index, title, cabinets, color) => {
    setRedacting({
      index: index,
      title: title,
      cabinets: cabinets,
      color: color
    });
    setIsAddModalOpen(true);
  }

  return (
    <div className="b-data-table-wrap">
      <div className="b-data-table hovered">
        <div className="tr table-header sticky">
          <div className="th">
            <div className="text-overflow">Название</div>
          </div>
          <div className="th">
            <div className="text-overflow">Кабинеты</div>
          </div>
          <div className="th">
            <div className="text-overflow">Преподаватели</div>
          </div>
          <div className="th table-column-subject-color">
            <div className="text-overflow">Цвет</div>
          </div>
        </div>
        <div className="table-body">
          {Array.isArray(subjects) ? (
            subjects.map((subject, index) => (
              <Link key={index} onClick={() => redactingModal(index, subject.title, subject.cabinets, subject.color)}>
                <div className="tr">
                  <div className="td">
                    <div className="text-overflow">{subject.title}</div>
                  </div>
                  <div className="td">
                    <div className="text-overflow">{subject.cabinets && subject.cabinets.map((cabinet, cabinetIndex) => (
                      <span key={cabinetIndex}>{cabinet}; </span> // Используем span с key
                    ))}</div>
                  </div>
                  <div className="td">
                    <div className="text-overflow">{subject.teachers && subject.teachers.map((teacher, teacherIndex) => ( 
                      <span key={teacherIndex}>{teacher}; </span> // Используем span с key
                    ))}</div>
                  </div>
                  <div className="td table-column-subject-color">
                    <div className="text-overflow">
                      <div className="table-column-subject-color-circle" data-v-28f1f6b8="" style={{backgroundColor: subject.color}}></div>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
                <p>Добавьте предметы</p>
          )}
            
        </div>
      </div>
    </div>
  );
}

function Teachers({ setIsAddModalOpen }) {
  const { setRedacting, teachers, setTeachers } = useAuth();

  const location = useLocation();

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await getItem(localStorage.getItem('userID'), 'teachers');
        if (response.item === "") {
          setTeachers(null);
        } else {
          setTeachers(JSON.parse(response.item));
        }
      } catch (error) {
        console.error("Ошибка при получении учителей:", error);
        // Обработайте ошибку соответствующим образом
      }
    }
    if (!teachers) {
      fetchData();
    }
  }, [location]);

  const redactingModal = (index, teacher) => {
    setRedacting({
      index: index,
      teacher: teacher
    });
    setIsAddModalOpen(true);
  }

  return (
    <div className="b-data-table-wrap">
      <div className="b-data-table hovered">
        <div className="tr table-header sticky">
          <div className="th">
            <div className="text-overflow">ФИО</div>
          </div>
        </div>
        <div className="table-body">
          {teachers &&
          teachers.length > 0 ? (
            teachers.map((teacher, index) => (
              <Link key={index} onClick={() => redactingModal(index, teacher)}>
                <div className="tr">
                  <div className="td">
                    <div className="text-overflow">{teacher}</div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
                <p>Добавьте преподавателей</p>
          )}
            
        </div>
      </div>
    </div>
  );
}

function Cabinets({ setIsAddModalOpen }) {
  const { setRedacting, cabinets, setCabinets } = useAuth();

  const location = useLocation();

  useEffect(() => {
    // console.log('useEffect сработал, текущий путь:', location.pathname);
    async function fetchData() {
      try {
        const response = await getItem(localStorage.getItem('userID'), 'classrooms');
        if (response.item === "") {
          setCabinets(null);
        } else {
          setCabinets(JSON.parse(response.item));
        }
      } catch (error) {
        console.error("Ошибка при получении кабинетов:", error);
        // Обработайте ошибку соответствующим образом
      }
    }
    if (!cabinets) {
      fetchData();
    }
  }, [location]);

  const redactingModal = (index, title, maxCount) => {
    setRedacting({
      index: index,
      title: title,
      maxCount: maxCount
    });
    setIsAddModalOpen(true);
  }

  return (
    <div className="b-data-table-wrap">
      <div className="b-data-table hovered">
        <div className="tr table-header sticky">
          <div className="th">
            <div className="text-overflow">Название</div>
          </div>
          <div className="th">
            <div className="text-overflow">Количество мест</div>
          </div>
        </div>
        <div className="table-body">
          {cabinets &&
          cabinets.length > 0 ? (
            cabinets.map((cabinet, index) => (
              <Link key={index} onClick={() => redactingModal(index, cabinet.title, cabinet.maxCount)}>
                <div className="tr">
                  <div className="td">
                    <div className="text-overflow">{cabinet.title}</div>
                  </div>
                  <div className="td">
                    <div className="text-overflow">{cabinet.maxCount}</div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
                <p>Добавьте кабинеты</p>
              )}
            
        </div>
      </div>
    </div>
  );
}

function RegistrationForm({ onRegistrationSuccess }) {
  const nicknameRef = useRef(null);
  const passwRef = useRef(null);
  const [registrationError, setRegistrationError] = useState(null);
  const {setUserId, status, setStatus} = useAuth();
  const [authMode, setAuthMode] = useState('reg');

  const handleSubmitAuth = async (event) => {
    event.preventDefault();
    const nickname = nicknameRef.current.value;
    const password = passwRef.current.value;
    const inputStatus = document.getElementById('status-select').value;
    if (!inputStatus) {
      inputStatus = 'student';
    }
    //console.log(nickname, password, status);
        
        const data = await regFetch(nickname, password, authMode, inputStatus, setRegistrationError);
        
        //console.log(data)
        if (data) {
         // Успешная регистрация
         localStorage.setItem('nickname', nickname);
         localStorage.setItem('password', password);
         localStorage.setItem('userID', data.user_id);
         localStorage.setItem('status', data.status); // Преподаватель или ученик
         setUserId(data.user_id);

         onRegistrationSuccess(); // Уведомляем App о регистрации
         setRegistrationError(null);
        }
    };

    const changeAuthMode = () => {
      if (authMode === 'reg') {
        setAuthMode('login');
      } else {
        setAuthMode('reg');
      }
    }

    return (
      <div className="popups-wrap popup_show">
        <div className="popup-wrap-component" style={{ width: '758px' }}>
          <form onSubmit={(e) => handleSubmitAuth(e)}>
            <div className="popup-modal">
              <div className="popup-modal-title">Регистрация
              </div>
              <div className="popup-modal-content">
                  <div className="b-data-table b-data-table--form popup"></div>
                    <div className="tr">
                        <div className="td" data-v-27c3e941="">
                            <div className="b-control" data-v-5f001481="">
                                <input autoComplete="off" maxLength="120" placeholder="Никнейм" data-v-5f001481="" ref={nicknameRef} required />
                            </div>
                        </div>
                    </div>
                    <div className="tr">
                        <div className="td" data-v-27c3e941="">
                            <div className="b-control" data-v-5f001481="">
                                <input type="password" autoComplete="off" maxLength="120" placeholder="Пароль" data-v-5f001481="" ref={passwRef} required />
                            </div>
                        </div>
                        
                          <div className="td" data-v-27c3e941="">
                            <div className="status-selector">
                              <label htmlFor="status-select">Статус:</label>
                              <select
                                id="status-select"
                                className="status-dropdown"
                              >
                                <option value="student">Студент</option>
                                <option value="teacher">Преподаватель</option>
                              </select>
                            </div>
                          </div>
                        
                    </div>
                    
              </div>
              <div className="popup-modal-actions">
                  <div className="btn btn-sm btn-info text mr-auto" data-v-49f5f391="" onClick={changeAuthMode}>
                      <span className="btn-content" data-v-49f5f391="">{authMode === 'reg' ? ('Есть аккаунт? Войти') : ('Зарегистрироваться')}</span>
                  </div>
                  <button className="btn btn-primary text ml-auto" type="submit" data-v-49f5f391="">
                      <span className="btn-content" data-v-49f5f391="">{authMode === 'reg' ? ('Зарегистрироваться') : ('Войти')}</span>
                  </button>
              </div>{registrationError && <p style={{ color: 'red' }}>{registrationError}</p>}
            </div>
          </form>
        </div>
      </div>
    );
}

function AddModal({ currentPath, isOpen, onClose }) {
  const modalRef = useRef(null); // Ссылка на DOM-элемент модального окна
  const formRef = useRef(null);

  const { setTableName } = useAuth();
  const {schedule, setSchedule, setGroups, scheduleID, redacting, setRedacting, cabinets, setCabinets, subjects, setSubjects, teachers, setTeachers} = useAuth();

  const [cabinetsList, setCabinetsList] = useState(null); // State для списка всех кабинетов
  const [selectedCabinetsIndices, setSelectedCabinetsIndices] = useState([]);

  const [teachersList, setTeachersList] = useState(null);
  const [selectedTeachersIndices, setSelectedTeachersIndices] = useState([]);

  const [isDropdownCabinetsOpen, setIsDropdownCabinetsOpen] = useState(false); // State для управления видимостью выпадающего списка
  const [isDropdownTeachersOpen, setIsDropdownTeachersOpen] = useState(false);

  const location = useLocation();

    useEffect(() => {
        function handleClickOutside(event) {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                onClose(); // Закрыть модальное окно
            }
        }

        // Добавить обработчик события при монтировании компонента
        document.addEventListener("mousedown", handleClickOutside);

        // Удалить обработчик события при размонтировании компонента (cleanup)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [onClose]);

    useEffect(() => {
      if (currentPath === "/subjects") {
          async function fetchCabinets() {
            try {
              const userId = localStorage.getItem('userID');
              if (!userId) {
                console.error("userID не найден в localStorage");
                return;
              }
              const response = await getItem(userId, 'classrooms');
              //console.log(JSON.parse(response.item));
              if (response.item === "") {
                setCabinetsList([]); // Если ответ пустой, очищаем список
              } else {
                const data = JSON.parse(response.item);
                //console.log(data);
                setCabinetsList(data);
              }
            } catch (error) {
              console.error("Ошибка при получении кабинетов в предметах:", error);
              // Обработайте ошибку соответствующим образом
            }
          }
          async function fetchTeachers() {
            try {
              const userId = localStorage.getItem('userID');
              if (!userId) {
                console.error("userID не найден в localStorage");
                return;
              }
              const response = await getItem(userId, 'teachers');
              //console.log(JSON.parse(response.item));
              if (response.item === "") {
                setTeachersList([]); // Если ответ пустой, очищаем список
              } else {
                const data = JSON.parse(response.item);
                //console.log(data);
                setTeachersList(data);
              }
            } catch (error) {
              console.error("Ошибка при получении кабинетов в предметах:", error);
              // Обработайте ошибку соответствующим образом
            }
          }

          fetchCabinets();
          
          fetchTeachers();
          
          
        }
    }, [location]);

    // --- useEffect для отслеживания изменений cabinetsList ---
    // useEffect(() => {
    //     console.log("cabinetsList state изменился:", cabinetsList);
    // }, [cabinetsList]); // Зависимость: cabinetsList

    // Функция для переключения видимости выпадающего списка
    const toggleDropdownCabinet = () => {
      setIsDropdownCabinetsOpen(prevState => !prevState); // Используем функциональное обновление состояния
    };
    const toggleDropdownTeacher = () => {
      setIsDropdownTeachersOpen(prevState => !prevState);
    };

    // Функция для обработки изменения чекбокса
    const handleCabinetChange = (indexToToggle) => {
      setSelectedCabinetsIndices(prevSelectedIndices => {
        if (prevSelectedIndices.includes(indexToToggle)) {
          // Если индекс уже выбран, удаляем его
          return prevSelectedIndices.filter(index => index !== indexToToggle);
        } else {
          // Если индекс не выбран, добавляем его
          return [...prevSelectedIndices, indexToToggle];
        }
      });
    };

     const handleTeacherChange = (indexToToggle) => {
      setSelectedTeachersIndices(prevSelectedIndices => {
        if (prevSelectedIndices.includes(indexToToggle)) {
          // Если индекс уже выбран, удаляем его
          return prevSelectedIndices.filter(index => index !== indexToToggle);
        } else {
          // Если индекс не выбран, добавляем его
          return [...prevSelectedIndices, indexToToggle];
        }
      });
    };
    
    if (!isOpen) return null;

    let title = '';
    let modalContent = '';
    let modalActionText = '';
    let handleSubmit = null;
    let deleteButton = '';
    let handleDelete = null

    switch (currentPath) {
        case "/schedules":
          title = "Добавить расписание";
          const status = localStorage.getItem('status');
          if (status == 'teacher') {
            modalContent = 
            <>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="120" placeholder="Название" data-v-5f001481="" id='nameSchedule' />
                  </div>
                </div>
              </div>
            </>;
          } else if (status == 'student') {
            modalContent = 
            <>
            Введите логин учителя или ID расписания
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="120" placeholder="Логин учителя или ID расписания" data-v-5f001481="" id='nameSchedule' />
                  </div>
                </div>
              </div>
            </>;
          }
          
          modalActionText = 'Добавить';
          if (status == 'teacher') {
            handleSubmit = async (event) => {
              event.preventDefault();
              const scheduleName = document.getElementById('nameSchedule').value;
              try {
                const data = await addSchedule(scheduleName, localStorage.getItem('userID'), 'teacher');
                if (data && !data.error) {
                  if (data.schedule_ids) {
                    // Расписание успешно добавлено
                    localStorage.setItem('scheduleID', data.schedule_id);
                    setTableName(scheduleName);
                    
                    // Новый элемент добавляется в расписание
                    const newScheduleItem = { id: data.schedule_ids[0], title: scheduleName };
                    setSchedule(prevState => [...prevState, newScheduleItem]);
                    onClose(); // Закрываем модальное окно
                  }
                } else {
                  throw new Error(data?.error || 'Unknown error occurred');
                }
              } catch (err) {
                console.error(err.message); // Логируем сообщение об ошибке
              }
            }
          } else if (status == 'student') {
            handleSubmit = async (event) => {
              event.preventDefault();
              const scheduleName = document.getElementById('nameSchedule').value;
              const data = await addSchedule(scheduleName, localStorage.getItem('userID'), 'student');
              if (data.schedule_ids) {
                // Расписание добавлено
                localStorage.setItem('scheduleID', data.schedule_id);
                setTableName(scheduleName);
                // console.log(schedule);
                // Получаем новый элемент
                const response = JSON.parse(data.schedule_ids);
                // console.log(response);
                var i = 0;
                response.forEach(newSchedule => {
                  // console.log(schedule);
                  const newScheduleItem = { id: newSchedule.id, title: newSchedule.name };
                  setSchedule([...schedule, newScheduleItem]);
                });

                // console.log(schedule);
                onClose();
                window.location.reload(); // По хорошему нужно чтобы use effect загрузки данных выполнился в компоненте Schedules
              }
            }
          }
          break;
        case "/groups":
          if (redacting === null) {
            title = "Добавить группу";
            modalContent = 
            <>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="120" placeholder="Название" data-v-5f001481="" id='nameGroup' />
                  </div>
                </div>
              </div>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="120" placeholder="Количество учащихся" data-v-5f001481="" id='studentsCount' type='number' />
                  </div>
                </div>
              </div>
            </>;
            modalActionText = 'Добавить';
            handleSubmit = async (event) => {
              // console.log(localStorage.getItem('scheduleID'));
              event.preventDefault();
              const groupName = document.getElementById('nameGroup').value;
              const studentsCount = document.getElementById('studentsCount').value;
              const data = await addGroup(groupName, studentsCount, localStorage.getItem('scheduleID'));
              // console.log(data);
              const groupsData = JSON.parse(data.groups);
              
              if (data) {
                // Группа добавлена
                setGroups(groupsData);
                onClose();
              }
            }
          } else {
            const redactingData = redacting;
            title = redactingData.title;
            handleDelete =  async () => {
              const index = redactingData.index;
              const action = 'delete';
              const data = await editGroup('', '', 0, index, localStorage.getItem('scheduleID'), action);
              // console.log(data);
              const groupsData = JSON.parse(data.groups);
              
              if (data) {
                // Группа добавлена
                setGroups(groupsData);
                setRedacting(null);
                onClose();
              }
            }
            deleteButton =
            <div className="btn btn-primary text mr-auto error" data-v-49f5f391="" onClick={handleDelete}>
                <span className="btn-content" data-v-49f5f391="">Удалить</span>
            </div>
            modalContent = 
            <>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="120" placeholder="Название" data-v-5f001481="" id='nameGroup' />
                  </div>
                </div>
              </div>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="120" placeholder="Количество учащихся" data-v-5f001481="" id='studentsCount' type='number' />
                  </div>
                </div>
              </div>
            </>;
            modalActionText = 'Изменить';
            handleSubmit = async (event) => {
              console.log(localStorage.getItem('scheduleID'));
              console.log(schedule);
              event.preventDefault();
              const groupName = document.getElementById('nameGroup').value;
              const studentsCount = document.getElementById('studentsCount').value;
              // console.log(groupName);console.log(studentsCount);
              const index = redactingData.index;
              const action = 'edit';
              if (!(groupName === '' && studentsCount === '')) {
                const data = await editGroup('', groupName, studentsCount, index, localStorage.getItem('scheduleID'), action);
                // console.log(data);
                const groupsData = JSON.parse(data.groups);
                
                if (data) {
                  // Группа добавлена
                  setGroups(groupsData);
                  setRedacting(null);
                  onClose();
                }
              }
                
            }
          }
          break;
        case "/cabinets":
          if (redacting === null) {
            title = "Добавить кабинет";
            modalContent = 
            <>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="50" placeholder="Название" data-v-5f001481="" id='nameCabinet' />
                  </div>
                </div>
              </div>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="150" placeholder="Количество мест" data-v-5f001481="" id='maxCount' type='number' />
                  </div>
                </div>
              </div>
            </>;
            modalActionText = 'Добавить';
            handleSubmit = async (event) => {
              event.preventDefault();
              const nameCabinet = document.getElementById('nameCabinet').value;
              const maxCount = document.getElementById('maxCount').value;
              const itemData = {
                nameCabinet: nameCabinet,
                maxCount: maxCount
              };
              const data = await addItem('classrooms', itemData, localStorage.getItem('userID'));

              // console.log(data);
              if (data) {
                setCabinets(Object.values(JSON.parse(data)));
                onClose();
              }
            }
          } else {
            const redactingData = redacting;
            const index = redactingData.index;
            title = redactingData.title;
            handleDelete =  async () => {
              
              const action = 'delete';
              const itemData = {};
              const data = await editItem('classrooms', itemData, localStorage.getItem('userID'), index, action);
              console.log(Object.values(JSON.parse(data)));
              
              if (data && !data.error) {
                // Группа добавлена
                setCabinets(Object.values(JSON.parse(data)));
                setRedacting(null);
                onClose();
              }
            }
            deleteButton =
            <div className="btn btn-primary text mr-auto error" data-v-49f5f391="" onClick={handleDelete}>
                <span className="btn-content" data-v-49f5f391="">Удалить</span>
            </div>
            modalContent = 
            <>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input placeholder={'Название ('+redactingData.title+')'} autoComplete="off" maxLength="120" data-v-5f001481="" id='nameCabinet' />
                  </div>
                </div>
              </div>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="120" placeholder="Количество мест" data-v-5f001481="" id='maxCount' type='number' />
                  </div>
                </div>
              </div>
            </>;
            modalActionText = 'Изменить';
            handleSubmit = async (event) => {
              // console.log(localStorage.getItem('scheduleID'));
              event.preventDefault();
              const nameCabinet = document.getElementById('nameCabinet').value;
              const maxCount = document.getElementById('maxCount').value;
              const action = 'edit';
              const itemData = {
                nameCabinet: nameCabinet,
                maxCount: maxCount
              };
              const data = await editItem('classrooms', itemData, localStorage.getItem('userID'), index, action);
              // console.log(data);
              // const classroomsData = JSON.parse(data.groups);
              
              if (data && !data.error) {
                // Группа добавлена
                setCabinets(Object.values(JSON.parse(data)));
                setRedacting(null);
                onClose();
              }
            }
          }
            break;
        case "/subjects":
          modalContent = 
          <>
            <div className="tr">
              <div className="td" data-v-27c3e941="">
                <div className="b-control" data-v-5f001481="">
                  <input autoComplete="off" maxLength="50" placeholder="Название" data-v-5f001481="" id='nameSubject' />
                </div>
              </div>
              <div className="td" data-v-27c3e941="">
                <div className="b-control" data-v-5f001481="">
                  <div className="custom-dropdown"> {/* Контейнер для всего выпадающего списка */}
                    <div className="dropdown-toggle" onClick={() => setIsDropdownCabinetsOpen(prevState => !prevState)}>
                      Кабинеты
                    </div>

                    {isDropdownCabinetsOpen == true && cabinetsList ? (
                      <div className="dropdown-menu">
                        {cabinetsList.map((cabinet, index) => (
                          <div key={index} className="dropdown-item">
                            <label>
                              <input
                                type="checkbox"
                                // Отмечаем чекбокс, если индекс кабинета выбран
                                checked={selectedCabinetsIndices.includes(index)}
                                onChange={() => handleCabinetChange(index)}
                              />
                              {cabinet.title}
                            </label>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <></>
                    )} 
                  </div>
                </div>
              </div>
              <div className="td" data-v-27c3e941="">
                <div className="b-control" data-v-5f001481="">
                  <div className="custom-dropdown"> {/* Контейнер для всего выпадающего списка */}
                    <div className="dropdown-toggle" onClick={() => setIsDropdownTeachersOpen(prevState => !prevState)}>
                      Учителя
                    </div>

                    {isDropdownTeachersOpen == true && teachersList ? (
                      <div className="dropdown-menu">
                        {teachersList.map((teacher, index) => (
                          <div key={index} className="dropdown-item">
                            <label>
                              <input
                                type="checkbox"
                                checked={selectedTeachersIndices.includes(index)}
                                onChange={() => handleTeacherChange(index)}
                              />
                              {teacher}
                            </label>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <></>
                    )} 
                  </div>
                </div>
              </div>
              <div className="td" data-v-27c3e941="">
                <div className="b-control" data-v-5f001481="">
                  <label htmlFor='colorSubject'>Цвет:</label>
                  
                  {redacting !== null ? (
                    <input autoComplete="off" placeholder="Цвет" data-v-5f001481="" id='colorSubject' type='color' defaultValue={redacting.color}/>
                  ) : (
                    <input autoComplete="off" placeholder="Цвет" data-v-5f001481="" id='colorSubject' type='color'/>
                  )} 
                </div>
              </div>
            </div>
          </>;
          
          if (redacting === null) {
            title = "Добавить предмет";
            
            modalActionText = 'Добавить';
            handleSubmit = async (event) => {
              event.preventDefault();
              const nameSubject = document.getElementById('nameSubject').value;
              const colorSubject = document.getElementById('colorSubject').value;
              const selectedTitles = selectedCabinetsIndices
                .map(index => cabinetsList[index]?.title) // Безопасно получаем title
                .filter(title => title); // Удаляем undefined/null
              const selectedTeachers = selectedTeachersIndices
                .map(index => teachersList[index]);
              // console.log(selectedTeachers);
              // console.log(selectedTeachersIndices);
              const itemData = {
                nameSubject: nameSubject,
                subjectTitles: selectedTitles,
                nameTeacher: selectedTeachers,
                colorSubject: colorSubject
              };
              const data = await addItem('subjects', itemData, localStorage.getItem('userID'));

              //console.log(data);
              if (data) {
               setSubjects(Object.values(JSON.parse(data)));
               onClose();
              }
            }
          } else {
            const redactingData = redacting;
            const index = redactingData.index;
            title = redactingData.title;
            handleDelete =  async () => {
              const action = 'delete';
              const itemData = {};
              const data = await editItem('subjects', itemData, localStorage.getItem('userID'), index, action);
              //console.log(Object.values(JSON.parse(data)));
              
              if (data && !data.error) {
                // Группа добавлена
                setSubjects(Object.values(JSON.parse(data)));
                setRedacting(null);
                onClose();
              }
            }
            deleteButton =
            <div className="btn btn-primary text mr-auto error" data-v-49f5f391="" onClick={handleDelete}>
                <span className="btn-content" data-v-49f5f391="">Удалить</span>
            </div>
            
            modalActionText = 'Изменить';
            handleSubmit = async (event) => {
              // console.log(localStorage.getItem('scheduleID'));
              event.preventDefault();
              const nameSubject = document.getElementById('nameSubject').value;
              const colorSubject = document.getElementById('colorSubject').value;
              const selectedTitles = selectedCabinetsIndices
                .map(index => cabinetsList[index]?.title) // Безопасно получаем title
                .filter(title => title); // Удаляем undefined/null
              const selectedTeachers = selectedTeachersIndices
                .map(index => teachersList[index]);
              const itemData = {
                nameSubject: nameSubject,
                subjectTitles: selectedTitles,
                nameTeacher: selectedTeachers,
                colorSubject: colorSubject
              };
              const data = await editItem('subjects', itemData, localStorage.getItem('userID'), index, 'edit');
              //console.log(data);
              // const classroomsData = JSON.parse(data.groups);
              
              if (data && !data.error) {
                // Группа добавлена
                setSubjects(Object.values(JSON.parse(data)));
                setRedacting(null);
                onClose();
              }
            }
          }
            break;
          case "/teachers":
          if (redacting === null) {
            title = "Добавить учителя";
            modalContent = 
            <>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input autoComplete="off" maxLength="50" placeholder="ФИО" data-v-5f001481="" id='nameTeacher' />
                  </div>
                </div>
              </div>
            </>;
            modalActionText = 'Добавить';
            handleSubmit = async (event) => {
              event.preventDefault();
              const nameTeacher = document.getElementById('nameTeacher').value;
              const itemData = {
                nameTeacher: nameTeacher
              };
              const data = await addItem('teachers', itemData, localStorage.getItem('userID'));

              // console.log(data);
              if (data) {
                setTeachers(JSON.parse(data));
                onClose();
              }
            }
          } else {
            const redactingData = redacting;
            modalContent = 
            <>
              <div className="tr">
                <div className="td" data-v-27c3e941="">
                  <div className="b-control" data-v-5f001481="">
                    <input defaultValue={redactingData.teacher} autoComplete="off" maxLength="50" placeholder="ФИО" data-v-5f001481="" id='nameTeacher' />
                  </div>
                </div>
              </div>
            </>;
            const index = redactingData.index;
            title = redactingData.teacher;
            handleDelete =  async () => {
              const itemData = {};
              const data = await editItem('teachers', itemData, localStorage.getItem('userID'), index, 'delete');
              // console.log(JSON.parse(data));
              
              if (data && !data.error) {
                setTeachers(JSON.parse(data));
                setRedacting(null);
                onClose();
              }
            }
            deleteButton =
            <div className="btn btn-primary text mr-auto error" data-v-49f5f391="" onClick={handleDelete}>
                <span className="btn-content" data-v-49f5f391="">Удалить</span>
            </div>
            
            modalActionText = 'Изменить';
            handleSubmit = async (event) => {
              // console.log(localStorage.getItem('scheduleID'));
              event.preventDefault();
              const nameTeacher = document.getElementById('nameTeacher').value;
              const itemData = {
                nameTeacher: nameTeacher
              };
              const data = await editItem('teachers', itemData, localStorage.getItem('userID'), index, 'edit');
              console.log(data);
              // const classroomsData = JSON.parse(data.groups);
              
              if (data && !data.error) {
                // Группа добавлена
                setTeachers(JSON.parse(data));
                setRedacting(null);
                onClose();
              }
            }
          }
          break;
        default:
          title = 'Неизвестная страница';
          modalContent = 'Ошибка страницы.';
          modalActionText = '';
          handleSubmit = () => {};
          break;
    }

    return (
        <div className="popups-wrap popup_show">
            <div className="popup-wrap-component" style={{ width: '758px' }} ref={modalRef}>
                <form noValidate ref={formRef} onSubmit={handleSubmit}>
                    <div className="popup-modal">
                        <div className="popup-modal-title">{title}
                            <div className="popup-close" onClick={onClose}>
                              <FontAwesomeIcon icon="close" />
                            </div>
                        </div>
                        <div className="popup-modal-content">
                            <div className="b-data-table b-data-table--form popup">
                                <>{modalContent}</>
                            </div>
                        </div>
                        <div className="popup-modal-actions">
                          {deleteButton !== '' ? (
                            <>{deleteButton}</>
                          ) : (
                            <></>
                          )}
                            <button className="btn btn-primary text ml-auto" type="submit" data-v-49f5f391="">
                                <span className="btn-content" data-v-49f5f391="">{modalActionText}</span>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

function Header({ currentPath, onAddScheduleClick }) {
  let title = "";
  let button = null;
  let searchBar = false;

  const { isLoggedIn, handleLogout, allowAccess, setAllowAccess } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const markInstance = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const context = document.querySelector('.l-application-page-content');
    markInstance.current = new Mark(context);

    return () => {
      if (markInstance.current) {
        markInstance.current.unmark(); // Очищаем подсветку при размонтировании
      }
    };
  }, [location]);

    // Подсветка при изменении searchTerm
    useEffect(() => {
      if (!markInstance.current) return;

      markInstance.current.unmark(); // Удаляем старые выделения
      if (searchTerm.trim()) {
        markInstance.current.mark(searchTerm, {
          className: 'search-highlight', // Класс для CSS
          exclude: ['script', 'style', 'nav', '.no-highlight'], // Исключаем ненужные элементы
        });
      }
    }, [searchTerm]);

  const handleInputChange = (event) => {
    setSearchTerm(event.target.value); // Update the state when the input changes
  };

  const clearSearch = () => {
    setSearchTerm(''); // Function to clear the search term
  };

  const handleLogin = () => {
    setAllowAccess(false);
  };

  const timesCircleStyle = {
    display: searchTerm ? 'block' : 'none' // Show if searchTerm has value, hide otherwise
  };

    switch (currentPath) {
        case "/schedules":
            title = "Расписания";
            button = (
                <div className="btn-header-action" onClick={onAddScheduleClick}>
                    <div className="btn-floating btn-sm btn-info"><FontAwesomeIcon icon="plus" /></div>
                    <div className="btn-header-action-label">Добавить расписание</div>
                </div>
            );
            searchBar = true;
            break;
        case "/bells":
            title = "Звонки";
            searchBar = true;
            break;
        case "/work-times":
            title = "Рабочее время";
            searchBar = true;
            break;
        // ... Добавьте логику для остальных путей
        case "/workloads":
          title = "Нагрузка";
          searchBar = true;
          break;
        case "/lessons":
          title = "Сетка уроков";
          searchBar = true;
          break;
        case "/print/schedule":
          title = "Печать";
          let params = new URLSearchParams(document.location.search);
          let key = params.get('key');
          if (currentPath.endsWith('print/schedule') && key != null) {

          };
          break;
        case "/groups":
          title = "Группы";
          button = (
                <div className="btn-header-action" onClick={onAddScheduleClick}>
                    <div className="btn-floating btn-sm btn-info"><FontAwesomeIcon icon="plus" /></div>
                    <div className="btn-header-action-label">Добавить Группу</div>
                </div>
            );
          searchBar = true;
          break;
        case "/subjects":
          title = "Предметы";
          button = (
              <div className="btn-header-action" onClick={onAddScheduleClick}>
                  <div className="btn-floating btn-sm btn-info"><FontAwesomeIcon icon="plus" /></div>
                  <div className="btn-header-action-label">Добавить Предмет</div>
              </div>
            );
          searchBar = true;
          break;
        case "/teachers":
          title = "Учителя";
          button = (
              <div className="btn-header-action" onClick={onAddScheduleClick}>
                  <div className="btn-floating btn-sm btn-info"><FontAwesomeIcon icon="plus" /></div>
                  <div className="btn-header-action-label">Добавить Учителя</div>
              </div>
            );
          searchBar = true;
          break;
        case "/cabinets":
          title = "Кабинеты";
          searchBar = true;
          button = (
            <div className="btn-header-action" onClick={onAddScheduleClick}>
                <div className="btn-floating btn-sm btn-info"><FontAwesomeIcon icon="plus" /></div>
                <div className="btn-header-action-label">Добавить Кабинет</div>
            </div>
          );
          break;
        case "/typesLessons":
          title = "Вид занятия";
          searchBar = true;
          break;
        case "/account":
          title = "Аккаунт";
          searchBar = false;
          break;
        case "/":
          title = "";
          searchBar = true;
          break;
        default:
            title = "Неизвестная страница";
    }

    return (
      <>
        <div className="l-application-header">
            {button}
            <div className="title">{title}</div>
            {isLoggedIn ? (
              <div className="btn-header-action ml-auto" onClick={handleLogout}>
                <>{localStorage.getItem('nickname')} &nbsp;&nbsp;&nbsp;</>
                <div className="btn-floating btn-sm btn-info"><FontAwesomeIcon icon={faDoorOpen} /></div>
                <div className="btn-header-action-label">Выйти</div>
              </div>
            ) : ( // Если пользователь не залогинен
              <></>
            )}
            {allowAccess && !isLoggedIn ? (
              <div className="btn-header-action ml-auto" onClick={handleLogin}>
                <div className="btn-floating btn-sm btn-info"><FontAwesomeIcon icon={faDoorOpen} /></div>
                <div className="btn-header-action-label">Войти</div>
              </div>
            ) : ( // Если пользователь не залогинен
              <></>
            )}
          </div>
          {searchBar ? (
            <div className="l-application-filters">
              <div className="b-filters-field b-filters-field--search" data-v-665ab5c6>
                <FontAwesomeIcon icon="search" />
                <FontAwesomeIcon
                  icon="times-circle"
                  style={timesCircleStyle}
                  onClick={clearSearch}
                  className='fa fa-times-circle'
                />
                <input
                  placeholder="Поиск"
                  data-v-665ab5c6
                  value={searchTerm} // Bind input value to state
                  onChange={handleInputChange}
                />
              </div>
            </div>
          ) : null}
      </>
    );
}

function Account() {
  const navigate = useNavigate();
  const location = useLocation();
  const { schedule, groups, setGroups } = useAuth();
  const [selectedGroup, setSelectedGroup] = useState('');

  // Функция для сохранения выбранной группы в Local Storage
  const handleSaveGroup = () => {
    if (selectedGroup) {
      localStorage.setItem('group', selectedGroup);
    } else {
      alert('Выберите группу перед сохранением.');
    }
  };
  
  useEffect(() => {
    const scheduleId = localStorage.getItem('scheduleID');
      async function fetchGroupsData() {
          try {
              const response = await getGroups(scheduleId, null);
              const parsedGroups = JSON.parse(response.groups);
              setGroups(parsedGroups);
              
          } catch (error) {
              console.error("Ошибка при получении групп:", error);
              setGroups([]);
          }
      }
      fetchGroupsData();
  }, []);
  // console.log(groups);

  if (localStorage.getItem('status') === 'teacher') {
    navigate('/schedules');
    return;
  }

  return (
    <div>
      <h2>Аккаунт</h2>
      <label htmlFor="groupSelect">Выберите группу:</label>
        <select id="groupSelect" value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value)}>
          <option disabled value="">Выберите группу</option>
          {groups.map((item) => (
            <option key={item.title} value={item.title}>
              {item.title}
            </option>
          ))}
        </select>
        
        {/* Кнопка для сохранения группы */}
        <button onClick={handleSaveGroup}>Сохранить</button>
    </div>
  );
}

function App() {
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  
  const { isLoggedIn, setIsLoggedIn, tableName, allowAccess, setAllowAccess } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const status = localStorage.getItem('status');
  const currentPath = document.location.pathname;
  useEffect(() => {
      // Проверяем наличие данных в localStorage при загрузке приложения
      
      const nickname = localStorage.getItem('nickname');
      const password = localStorage.getItem('password');
      if (nickname && password) {
          setIsLoggedIn(true);
      } else {
          setIsAuthModalOpen(true); // Открываем модальное окно авторизации, если нет данных
      }

      let params = new URLSearchParams(document.location.search);
      let key = params.get('key');
      setAllowAccess(currentPath.endsWith('print/schedule') && key != null); // Разрешение доступа для незалогиненых пользователей
      // При переходе по ссылке просмотра/печати расписания 
  }, []);

  const handleRegistrationSuccess = () => {
        // Вызывается после успешной регистрации/входа
        setIsLoggedIn(true);        
  };

  const toggleMenu = () => {
    setIsMenuCollapsed(!isMenuCollapsed);
  };

  return (
    <div>
      {isLoggedIn || allowAccess ? ( // Если пользователь залогинен, отображаем приложение
      <Router>
        <div className={`l-application ${isMenuCollapsed ? 'e-sidebar-short' : ''} ${!isLoggedIn && allowAccess ? 'e-sidebar-none' : ''}`}>
          {!isLoggedIn && allowAccess ? '' : 
          <div className={`l-application-sidebar ${isMenuCollapsed ? 'sidebar--short' : ''}`}>
            <div className="sidebar-logo-wrap">
              <div className={`short-menu ${isMenuCollapsed ? 'short' : ''}"`} onClick={toggleMenu} data-v-8fe1244e>
                <FontAwesomeIcon icon="burger" />
              </div>
              <>
              {isMenuCollapsed ? '' : <div className="sidebar-logo"><span>TABLE</span><span>TIME</span></div>}
              </>

            </div>
            <div className="sidebar-menu">
              <Link to="/schedules" className="router-link-active router-link-exact-active sidebar-menu-item" aria-current="page">
                <div className="icon"><FontAwesomeIcon icon="calendar-alt" /></div>
                <div className="title">Расписания</div>
              </Link>
              <div className="sidebar-menu-item schedule">
                <div className="icon"><FontAwesomeIcon icon="angle-down" /></div>
                <div className="title" title="Тестовое расписание">{ tableName }</div>
              </div>
              <Link to="/bells" className="sidebar-menu-item">
                <div className="icon"><FontAwesomeIcon icon={['far', 'bell']} /></div>
                <div className="title">Звонки</div>
              </Link>
              <Link to="/work-times" className="sidebar-menu-item">
                <div className="icon"><FontAwesomeIcon icon="user-clock" /></div>
                <div className="title">Рабочее время</div>
              </Link>
              <Link to="/print/schedule" className="sidebar-menu-item">
                <div className="icon"><FontAwesomeIcon icon="print" /></div>
                <div className="title">Печать</div>
              </Link>
              {status === 'student' && (
                <>
                <Link to="/account" className="sidebar-menu-item">
                  <div className="icon"><FontAwesomeIcon icon="person" /></div>
                  <div className="title">Аккаунт</div>
                </Link>
                </>
              )}
              {status === 'teacher' && (
                <>
                  <div className="divider my-2"></div>
                  <Link to="/lessons" className="sidebar-menu-item">
                    <div className="icon"><FontAwesomeIcon icon="chalkboard" /></div>
                    <div className="title">Сетка уроков</div>
                  </Link>
                  <Link to="/groups" className="sidebar-menu-item">
                    <div className="icon"><FontAwesomeIcon icon="users" /></div>
                    <div className="title">Группы</div>
                  </Link>
                  <Link to="/subjects" className="sidebar-menu-item">
                    <div className="icon"><FontAwesomeIcon icon="book" /></div>
                    <div className="title">Предметы</div>
                  </Link>
                  <Link to="/teachers" className="sidebar-menu-item">
                    <div className="icon"><FontAwesomeIcon icon="user" /></div>
                    <div className="title">учителя</div>
                  </Link>
                  <Link to="/cabinets" className="sidebar-menu-item">
                    <div className="icon"><FontAwesomeIcon icon="building" /></div>
                    <div className="title">кабинеты</div>
                  </Link>
                </>
              )}
            </div>
          </div>}
            <PageContent/>
          </div>
      </Router>
      ) : ( // Если пользователь не залогинен, отображаем форму регистрации
        <RegistrationForm onRegistrationSuccess={ handleRegistrationSuccess } ></RegistrationForm>
        )}
    </div>

  );
}

function PageContent() {
    const location = useLocation();
    const currentPath = location.pathname;

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const { setRedacting } = useAuth();

    const handleAddScheduleClick = () => {
        setIsAddModalOpen(true);
    };

    const handleCloseAddModal = () => {
      setRedacting(null);
      setIsAddModalOpen(false);
    };

    return (
        <div className="l-application-content">
            <Header currentPath={currentPath} onAddScheduleClick={handleAddScheduleClick} />
            <div className="l-application-page-content ApplicationContent">
                <Routes>
                    <Route path="/" element={<Schedules />} />
                    <Route path="/schedules" element={<Schedules />} />
                    <Route path="/bells" element={<Bells />} />
                    <Route path="/work-times" element={<WorkTimes />} />
                    <Route path="/lessons" element={<Lessons />} />
                    <Route path="/print/schedule" element={<PrintSchedule />} />
                    <Route path="/groups" element={<Groups setIsAddModalOpen={setIsAddModalOpen}/>} />
                    <Route path="/subjects" element={<Subjects setIsAddModalOpen={setIsAddModalOpen} />} />
                    <Route path="/teachers" element={<Teachers setIsAddModalOpen={setIsAddModalOpen} />} />
                    <Route path="/cabinets" element={<Cabinets setIsAddModalOpen={setIsAddModalOpen}/>} />
                    <Route path="/account" element={<Account />} />
                </Routes>
            </div>
            <AddModal currentPath={currentPath} isOpen={isAddModalOpen} onClose={handleCloseAddModal} />
        </div>
    );
}

    // localStorage.removeItem('nickname');
    // localStorage.removeItem('password');

export default App;