// --- Компонент Lessons ---
import React, { useState, useEffect,  } from 'react';
import { useAuth } from '../AuthContext.js';

import GridLessonRow from './GridLessonRow.js';
import RenderLessionsHeader from './RenderLessionsHeader.js';

import { getGroups, editGroup } from '../fetchFunctions.js';

function Lessons() {
    const { scheduleId, groups, setGroups } = useAuth();
    const [isLoadingGroups, setIsLoadingGroups] = useState(true); // Состояние загрузки групп
    const [isLoadedGroups, setIsLoadedGroups] = useState(true); // Состояние загрузки групп
    let userId = localStorage.getItem('userId');

    useEffect(() => {
        async function fetchGroupsData() {
            setIsLoadingGroups(true);
            try {
                const response = await getGroups(scheduleId, null);
                const parsedGroups = JSON.parse(response.groups);
                setGroups(parsedGroups);
                setIsLoadingGroups(false);
                setIsLoadedGroups(false);

            } catch (error) {
                console.error("Ошибка при получении групп:", error);
                setGroups([]);
                setIsLoadingGroups(false);
            }
        }

        if (scheduleId) {
            fetchGroupsData();
        } else {
            setGroups([]);
            setIsLoadingGroups(false);
        }
    }, [scheduleId, setGroups, isLoadedGroups]);

    // Функция для обновления конкретного урока в общем состоянии groups
    const updateLesson = (groupIndex, weekDayIndex, lessonIndex, newSubjectData) => {
        setGroups(currentGroups => {
            // Проверяем, что groupIndex валиден
            if (groupIndex === undefined || groupIndex < 0 || groupIndex >= currentGroups.length) {
                console.error(`Неверный groupIndex: ${groupIndex}. Невозможно обновить.`);
                return currentGroups; // Возвращаем текущее состояние, если индекс некорректен
            }

            // --- Обновление состояния с глубоким копированием ---
            const newGroups = [...currentGroups]; // Копируем массив групп
            const updatedGroup = { ...newGroups[groupIndex] }; // Копируем группу

            // Копируем дни группы
            const newDays = updatedGroup.days ? [...updatedGroup.days] : []; // Безопасное копирование
            if (weekDayIndex < 0 || weekDayIndex >= newDays.length) {
                console.error(`Неверный weekDayIndex: ${weekDayIndex}.`);
                return currentGroups;
            }
            // Копируем уроки конкретного дня
            const newLessonsOfDay = newDays[weekDayIndex] ? [...newDays[weekDayIndex]] : []; // Безопасное копирование
             if (lessonIndex < 0 || lessonIndex >= newLessonsOfDay.length) {
                console.error(`Неверный lessonIndex: ${lessonIndex}.`);
                return currentGroups;
            }

            // Обновляем конкретный урок
            if (newSubjectData !== 'delete') {
              newLessonsOfDay[lessonIndex] = {
                title: newSubjectData.title,
                color: newSubjectData.color,
                cabinets: newSubjectData.cabinets || [],
                teachers: newSubjectData.teachers || []
              };
            } else { // Удаление
              newLessonsOfDay[lessonIndex] = '';
            }
            

            // Собираем все обратно
            newDays[weekDayIndex] = newLessonsOfDay;
            updatedGroup.days = newDays;
            newGroups[groupIndex] = updatedGroup;

            // --- Вызов API для сохранения изменений на сервере ---
            // Предполагаем, что editGroup принимает index группы (groupIndex)
            async function saveToServer() {
                try {
                    // Вам нужно будет получить scheduleId и userId для этого вызова
                    const scheduleIdForApi = localStorage.getItem('scheduleID'); // Или из useAuth
                    if (!scheduleIdForApi) {
                        console.error("scheduleID не найден для сохранения.");
                        return;
                    }
                    const response = await editGroup(
                        newGroups[groupIndex].days,
                        newGroups[groupIndex].title,
                        0,
                        groupIndex,
                        scheduleIdForApi,
                        "edit"
                    );
                    setIsLoadedGroups(true);
                    // console.log("API response after editGroup:", response);

                } catch (error) {
                    console.error("Ошибка при сохранении изменений на сервере:", error);
                    // Возможно, нужно откатить локальное изменение или уведомить пользователя
                }
            }
            saveToServer();
            // --- Конец вызова API ---

            return newGroups; // Возвращаем обновленный массив групп
        });
    };

    return (
        <div className="grid-lessons" data-v-a0667694="">
            <div className="grid-lessons-table">
                <RenderLessionsHeader />
                <div className="pages-visible-list">
                    <div className="pages-visible-wrap" style={{ height: '270px' }}> {/* Исправлен стиль */}
                        <div className="">
                            {isLoadingGroups ? (
                                <p>Загрузка расписания...</p>
                            ) : (
                                Array.isArray(groups) && groups.length > 0 ? (
                                    groups.map((group, groupIndex) => ( // <-- groupIndex для ключа и передачи
                                        <GridLessonRow
                                            key={ groupIndex}
                                            group={group}
                                            groupIndex={groupIndex} // <-- ПЕРЕДАЕМ groupIndex
                                            scheduleId={scheduleId}
                                            userId={userId} // Если нужен
                                            updateLesson={updateLesson}
                                        />
                                    ))
                                ) : (
                                    <p>Выберите расписание и добавьте группы</p>
                                )
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Lessons;