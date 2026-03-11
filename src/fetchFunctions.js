const api = 'http://terricont.online.swtest.ru/tableTime';
// const api = 'http://y967740m.beget.tech/table-time';
// const api = 'https://table-time.api';

export async function regFetch(nickname, password, authMode, status, errFunc) {
    const body = JSON.stringify({
        nick: nickname,
        passw: password,
        authMode: authMode,
        status: status
    });
    try {
            const response = await fetch(`${api}/reg.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: body
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
                // Вызываем errorHandler, если он передан
                if (errFunc) {
                    errFunc(errorMessage);
                }
                // Возвращаем ошибку, чтобы ее можно было обработать дальше
                console.warn(errorMessage);
                return
            }
            
            return data;
    } catch (error) {
            console.warn('Error fetching data:', error);
            errFunc(error.message || 'Registration failed');
    }
}

export async function addSchedule(name, userID, access) {
    const body = JSON.stringify({
        name: name,
        userID: userID,
        access: access
    });
    try {
            const response = await fetch(`${api}/addSchedule.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: body
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
                // Возвращаем ошибку, чтобы ее можно было обработать дальше
                console.warn(errorMessage);
                return;
            }
            
            return data;
    } catch (error) {
            console.warn('Error fetching data:', error);
    }
}

export async function editSchedule(id, action, archive, name) {
    const body = JSON.stringify({
        id: id,
        action: action,
        archive: archive,
        name: name
    });
    try {
            const response = await fetch(`${api}/editSchedule.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: body
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
                // Возвращаем ошибку, чтобы ее можно было обработать дальше
                console.warn(errorMessage);
                return;
            }
            
            return data;
    } catch (error) {
            console.warn('Error fetching data:', error);
    }
}

export async function getUserSchedules(userID, status) {
    const body = JSON.stringify({
        id: userID,
        status: status
    });
    try {
        const response = await fetch(`${api}/getSchedules.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: body
        });

        // Сначала проверяем статус ответа
        if (!response.ok) {
            const errorData = await response.json(); // Парсим тело ответа с сообщением об ошибке
            throw new Error(`Ошибка загрузки расписаний: ${errorData.error}`); // Генерируем исключение с информацией об ошибке
        }

        const data = await response.json();

        return data;
    } catch (error) {
        console.error('Ошибка при загрузке расписаний:', error.message);
    }
}
export async function getGroups(scheduleIDToSend, key) {
    if (scheduleIDToSend.length == 0) {
        scheduleIDToSend = 'null';
    }
    // console.log(scheduleIDToSend);
    try {
        const response = await fetch(`${api}/getGroups.php?scheduleID=${scheduleIDToSend}&key=${key}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Ошибка загрузки групп: ${errorData.error}`);
        }

        const data = await response.json();

        return data;
    } catch (error) {
        console.error('Ошибка при получении групп:', error.message);
    }
}

export async function addGroup(groupName, studentsCount, scheduleID) {
    const body = JSON.stringify({
        groupName: groupName,
        studentsCount: studentsCount,
        scheduleID: scheduleID
    });
    try {
            const response = await fetch(`${api}/addGroup.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: body
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
                // Возвращаем ошибку, чтобы ее можно было обработать дальше
                console.warn(errorMessage);
                return;
            }
            
            return data;
    } catch (error) {
            console.warn('Error fetching data:', error);
    }
}

export async function editGroup(days, groupName, studentsCount, index, scheduleID, action) {
    const body = JSON.stringify({
        days: days,
        groupName: groupName,
        studentsCount: studentsCount,
        index: index,
        scheduleID: scheduleID,
        action: action
    });
    try {
            const response = await fetch(`${api}/editGroups.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: body
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
                // Возвращаем ошибку, чтобы ее можно было обработать дальше
                console.warn(errorMessage);
                return;
            }
            return data;
    } catch (error) {
            console.warn('Error fetching data:', error);
    }
}

export async function addItem(item, data, userID) {
    const body = JSON.stringify({
        item: item,
        itemData: data,
        userID: userID
    });
    try {
        const response = await fetch(`${api}/addItem.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: body
        });
        const data = await response.json();
        if (!response.ok) {
            const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
            // Возвращаем ошибку, чтобы ее можно было обработать дальше
            console.warn(errorMessage);
            return;
        }
        return data;
    } catch (error) {
            console.warn('Error addItem:', error);
    }
}

export async function getItem(userID, item) {
    try {
        const response = await fetch(`${api}/getItem.php?id=${userID}&item=${item}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Ошибка загрузки групп: ${errorData.error}`);
        }

        const data = await response.json();

        return data;
    } catch (error) {
        console.error('Ошибка при получении items:', error.message);
    }
}

export async function editItem(item, data, userID, index, action) {
    const body = JSON.stringify({
        item: item,
        itemData: data,
        userID: userID,
        index: index,
        action: action
    });
    try {
        const response = await fetch(`${api}/editItem.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: body
        });
        const data = await response.json();
        if (!response.ok) {
            const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
            console.warn(errorMessage);
            return;
        }
        return data;
    } catch (error) {
        console.warn('Error addItem:', error);
    }
}

export async function deleteAccesedSchedule(idTodelete, userID) {
    const body = JSON.stringify({
        idTodelete: idTodelete,
        userID: userID
    });
    try {
        const response = await fetch(`${api}/deleteAccesedSchedule.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: body
        });
        const data = await response.json();
        if (!response.ok) {
            const errorMessage = data.error || `HTTP error! Status: ${response.status}`;
            console.warn(errorMessage);
            return;
        }
        return data;
    } catch (error) {
        console.warn('Error addItem:', error);
    }
}