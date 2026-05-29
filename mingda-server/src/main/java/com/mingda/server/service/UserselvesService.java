package com.mingda.server.service;

import com.mingda.pojo.entity.User;

public interface UserselvesService {
    User login(User user);

    User getById(Long id);

    void updateById(User user);
}
