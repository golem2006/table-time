import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getUserSchedules, editSchedule, deleteAccesedSchedule } from '../fetchFunctions.js';
import { useAuth } from '../AuthContext';
function Schedules() {
  const { schedule, setSchedule, setScheduleID, redacting } = useAuth();
  const { setTableName } = useAuth();

  const DAYS_OF_WEEK = 'пн, вт, ср, чт, пт, сб';
  const LESSONS_PER_DAY = 12;

  const status = localStorage.getItem('status');

  const scheduleApi = 'http://y967740m.beget.tech/print/schedule?key=';
  // const scheduleApi = 'http://localhost:3000/print/schedule?key=';

  const navigate = useNavigate();

  useEffect(() => {
    // console.log(redacting);
    async function fetchData() {
      try {
        const data = await getUserSchedules(localStorage.getItem('userID'), localStorage.getItem('status'));
        setSchedule(data);
      } catch (error) {
        console.error("Ошибка при получении расписания:", error);
        // Обработайте ошибку соответствующим образом
      }
    }
    fetchData();
    // console.log(schedule);
  }, [setSchedule]);

  const handleSetTitleTable = useCallback((title, id) => {
    // e.stopPropagation();
    // console.log(e.target);
    setScheduleID(id);
    localStorage.setItem('scheduleID', id);
    setTableName(title);
    if (status === 'teacher') {
        navigate('/lessons');
    } else if (status === 'student') {
        navigate('/print/schedule');
    }
    
  }, []);

  const handleDelete = useCallback((e, id, title) => {
    e.stopPropagation();
    async function fetchData() {
      try {
        const data = await editSchedule(id, 'delete', '', '');
        //console.log(data);
        if (data) {
          e.target.closest('.scheduleItem').remove();
        }
      } catch (error) {
        console.error("Ошибка при удалении расписания:", error);
      }
    }
    if (window.confirm('! Вместе с Расписанием Удалятся Группы ! \nВы точно хотите удалить Расписание '+title+'?')) {
      fetchData();
    }
    
  }, []);

  const handleAccsesDelete = useCallback((e, id) => {
    e.stopPropagation();
    async function fetchData() {
      try {
        const data = await deleteAccesedSchedule(id, localStorage.getItem('userID'));
        //console.log(data);
        if (data.status == 'succsess') {
          e.target.closest('.scheduleItem').remove();
        }
      } catch (error) {
        console.error("Ошибка при удалении доступа к расписанию:", error);
      }
    }
    fetchData();
    
  }, []);

  const handleSave = useCallback((e, id) => {
    // console.log(e.target);
    e.stopPropagation();
    const schedule = document.getElementById('schedule-'+id);
    const name = schedule.querySelector('.name').value;
    const archive = schedule.querySelector('.status-dropdown').value;
    //console.log(name, archive);
    async function fetchData() {
      try {
        const data = await editSchedule(id, 'edit', archive, name);
        console.log(data);
      } catch (error) {
        console.error("Ошибка при удалении расписания:", error);
      }
    }
    fetchData();
  }, []);

  const handleCopyLink = useCallback((e, link) => {
    e.stopPropagation();
    
    navigator.clipboard.writeText(link);

    const durationMs = 2000;
    const notification = document.createElement('div');
    notification.classList.add('notification');
    notification.textContent = "Скопировано";
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = 1;
    }, 10);

    // Устанавливаем таймер для удаления
    setTimeout(() => {
        // Анимация исчезновения
        notification.style.opacity = 0;

        // Удаляем элемент из DOM после того, как анимация исчезновения завершится
        setTimeout(() => {
            notification.remove();
        }, 300); // Соответствует длительности transition (0.3s)
    }, durationMs);
    
  }, []);
  
  const stop = (e) => {
    //console.log(e.target);
    e.stopPropagation();
  }

  return (
    <div className="b-data-table-wrap">
      <div className="b-data-table hovered">
        <div className="tr table-header sticky">
          <div className="th">
            <div className="text-overflow">Название</div>
          </div>
          <div className="th">
            <div className="text-overflow">Дни недели</div>
          </div>
          <div className="th">
            <div className="text-overflow">Уроков в день</div>
          </div>
          <div className="th">
            <div className="text-overflow">Статус</div>
          </div>
          <div className="th">
            <div className="text-overflow">Ссылка</div>
          </div>
          <div className="th"></div>
        </div>
        <div className="table-body">
          {schedule.map((item, index) => (
            item.title && item.id ? (
            <div className='scheduleItem' id={'schedule-'+item.id} key={index}  onClick={() => handleSetTitleTable(item.title, item.id)}>
              <div className="tr">
                {status === 'student' && (
                    <div className="td">
                        <div className="text-overflow">
                            {item.title}
                        </div>
                    </div>
                )}
                {status === 'teacher' && (
                    <div className="td">
                      <input type='text' defaultValue={item.title} className="text-overflow name" onClick={(e) => { stop(e) }}></input>
                    </div>
                )}
                <div className="td">
                  <div className="text-overflow">{DAYS_OF_WEEK}</div>
                </div>
                <div className="td">
                  <div className="text-overflow">{LESSONS_PER_DAY}</div>
                </div>
                {status === 'teacher' && (
                    <div className="td" >
                      <div className="status-selector">
                        <select
                          defaultValue={item.archive}
                          className="status-dropdown"
                          onClick={(e) => { stop(e) }}
                        >
                          <option value="1">Активная</option>
                          <option value="0">В архиве</option>
                        </select>
                      </div>
                    </div>
                )}
                
                {status === 'student' && (
                    <div className="td" >
                       { item.archive == 1 && (<div className="text-overflow">Активная</div>) }
                       { item.archive == 0 && (<div className="text-overflow">В архиве</div>) }
                      </div>
                )}
                <div className="td">
                  <div className="text-overflow">
                    <a href={`${scheduleApi}${item.key}`}>{`${scheduleApi}${item.key}`}</a>
                    <div><FontAwesomeIcon icon="copy" className='copy-icon' onClick={(e) => {
                          handleCopyLink(e, `${scheduleApi}${item.key}`);
                        }} /></div>
                  </div>
                </div>
                {status === 'student' && (
                      <div className="td actions">
                        <div className="text-overflow delete-icon" onClick={(e) => {

                          handleAccsesDelete(e, item.id);
                        }}>
                          <FontAwesomeIcon icon="trash" />
                        </div>
                      </div>
                )}
                
                {status === 'teacher' && (
                <>
                    <div className="td actions">
                      <div className="text-overflow delete-icon" onClick={(e) => {

                        handleDelete(e, item.id, item.title);
                      }}>
                        <FontAwesomeIcon icon="trash" />
                      </div>
                      
                      <div className="text-overflow save-button" onClick={(e) => {

                        handleSave(e, item.id);
                      }}>
                        Сохранить
                      </div>
                    </div>
                </>
                )}
              </div>
            </div>
          ) : null
        ))}
        </div>
      </div>
    </div>
  );
}

export default Schedules;