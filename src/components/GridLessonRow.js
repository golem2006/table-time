import React, { useState, useEffect, useRef  } from 'react';
import { useAuth } from '../AuthContext';
import { getItem } from '../fetchFunctions.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';

const GridLessonRow = ({ group, groupIndex, updateLesson }) => {
  //console.log(group);
    // State для отслеживания, какая ячейка редактируется
    const [editingCell, setEditingCell] = useState(null); // { weekDayIndex: number, lessonIndex: number }
    // State для списка всех доступных предметов
    const [availableSubjects, setAvailableSubjects] = useState([]);
    // State для отображения выпадающего списка предметов
    const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState(false);
    // useRef для закрытия выпадающего списка при клике вне
    const dropdownRef = useRef(null);

    const { subjects, setSubjects } = useAuth();

    // Загрузка предметов при открытии дропдауна
    useEffect(() => {
      //console.log(availableSubjects);
        if (editingCell) { // Загружаем только когда начинаем редактировать ячейку
            async function fetchSubjects() {
                const response = await getItem(localStorage.getItem('userID'), 'subjects');
                if (response && response.item && response.item !== '') {
                  //console.log(JSON.parse(response.item));
                  setAvailableSubjects(JSON.parse(response.item));
                } else {
                  setAvailableSubjects(null);
                }
            }
            if (!subjects) { // Если предметы до этого не были загружены
              fetchSubjects(); // Запрашиваем с апи
            } else { // Если предметы уже есть в контексте
              setAvailableSubjects(subjects);
            }
            
        } else {
            setAvailableSubjects([]); // Сбрасываем, когда не редактируем
            setIsSubjectDropdownOpen(false);
        }
    }, [editingCell]);

    // Закрытие дропдауна при клике вне
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setEditingCell(null);
                setIsSubjectDropdownOpen(false);
            }
        }
        if (isSubjectDropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isSubjectDropdownOpen]);

    // Открытие режима редактирования ячейки
    const handleCellClick = (weekDayIndex, lessonIndex) => {
        setEditingCell({ weekDayIndex, lessonIndex });
        setIsSubjectDropdownOpen(true);
    };

    // Выбор предмета из выпадающего списка
    const handleSubjectSelect = (selectedSubject) => {
        if (!editingCell || groupIndex === undefined) return; // Убедимся, что все есть

        const { weekDayIndex, lessonIndex } = editingCell;

        // Вызываем функцию обновления, передавая ВСЕ необходимые данные
        if (selectedSubject !== 'delete') {
          updateLesson(groupIndex, weekDayIndex, lessonIndex, {
              title: selectedSubject.title,
              color: selectedSubject.color,
              cabinets: selectedSubject.cabinets || [],
              teachers: selectedSubject.teachers || []
          });
        } else {
          updateLesson(groupIndex, weekDayIndex, lessonIndex, 'delete');
        }
          

        setEditingCell(null);
        setIsSubjectDropdownOpen(false);
    };

    // Рендер ячейки
    const renderCell = (subjectData, weekDayIndex, lessonIndex) => {
        const subjectTitle = subjectData?.title || "";
        const subjectColor = subjectData?.color || '#fff';
        const cabinets = subjectData?.cabinets || '';
        const overlap = subjectData?.overlap || ''; // Ошибки пересечения
        // console.log(overlap);

        // Проверка на пустую ячейку
        if (!subjectTitle) {
            return (
                <div
                    key={`${groupIndex}-${weekDayIndex}-${lessonIndex}-empty`} // Уникальный key
                    className="cell w1"
                    onClick={() => handleCellClick(weekDayIndex, lessonIndex)}
                ></div>
            );
        }

        // Определение класса предупреждающего символа
    let warningIconClass = '';
    let tooltipText = '';

    if (overlap) {
        warningIconClass = 'icon-warning';
        tooltipText = overlap;
    }

    // Рендер основной ячейки
    return (
        <div
            key={`${groupIndex}-${weekDayIndex}-${lessonIndex}-lesson`}
            className={`cell ls w1 ${warningIconClass}`}
            onClick={() => handleCellClick(weekDayIndex, lessonIndex)}
        >
            {/* Основная информация о занятии */}
            <div className={`lesson ${overlap ? 'tooltip-container' : ''}`} style={{ background: subjectColor }}>
                {subjectTitle}<br /><br />
                {cabinets.join(', ')}
                {overlap.length > 0 && (
                    <div className="tooltip-text">
                        {overlap.map((item, index) => (
                            <div key={index}>{item}</div>
                        ))}
                    </div>
                )}
            </div>
            {/* Предупреждение с попапом, если имеется overlap */}
            {overlap && (
                <span className="tooltip-sign">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12" y2="16"></line></svg>
                    
                </span>
            )}
        </div>
    );

    };

    return (
        <div className="grid-lessons-row" ref={dropdownRef}>
            <div className="caption">{group.title}</div>
                {/* Безопасная проверка group.days */}
                {Array.isArray(group.days) ? (
                    group.days.flatMap((subjectsOfDay, weekDayIndex) =>
                        Array.isArray(subjectsOfDay) ? (
                            subjectsOfDay.map((subjectData, lessonIndex) =>
                                // renderCell уже возвращает div с key
                                renderCell(subjectData, weekDayIndex, lessonIndex)
                            )
                        ) : null // Если subjectsOfDay не массив
                    )
                ) : null} {/* Если group.days не массив */}

                {/* Выпадающий список предметов */}
                {isSubjectDropdownOpen && editingCell && availableSubjects && (
                    <div className="subject-dropdown-menu">
                        {availableSubjects.map((subject, index) => (
                            <div
                                key={index} // Предпочтительно уникальный ID предмета
                                className="subject-dropdown-item"
                                onClick={() => handleSubjectSelect(subject)}
                            >
                                <div className="subject-color-preview" style={{ backgroundColor: subject.color }}></div>
                                {subject.title}
                            </div>
                        ))}
                        <div className="subject-dropdown-item" onClick={() => handleSubjectSelect('delete')}>
                            <div className="subject-color-preview" style={{ backgroundColor: faTrash }}><FontAwesomeIcon icon="trash" /></div>
                            Удалить
                        </div>
                    </div>
                )}
        </div>
    );
};

export default GridLessonRow;