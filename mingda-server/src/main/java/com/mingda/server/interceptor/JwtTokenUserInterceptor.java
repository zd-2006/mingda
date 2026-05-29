package com.mingda.server.interceptor;

import com.mingda.common.context.BaseContext;
import com.mingda.common.properties.JwtProperties;
import com.mingda.common.utils.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.HashMap;
import java.util.Map;

@Component
@Slf4j
public class JwtTokenUserInterceptor implements HandlerInterceptor {
    @Autowired
    private JwtProperties jwtProperties;
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        //判断当前拦截到的是Controller的方法还是其他资源
        if (!(handler instanceof HandlerMethod)) {
            //当前拦截到的不是动态方法，直接放行
            return true;
        }

        String uri = request.getRequestURI();
        log.info("========== 拦截请求: {} {} ==========", request.getMethod(), uri);

        //1、从请求头中获取令牌
        String token = request.getHeader(jwtProperties.getUserTokenName());
        log.info("请求token: {}", token);

        //2、校验令牌
        try {
            Claims claims = JwtUtil.parseToken(jwtProperties.getUserSecretKey(), token);
            Long userId = Long.valueOf(claims.get("UserId").toString());
            log.info("token校验通过, 当前用户id: {}", userId);
            BaseContext.setCurrentId(userId);
            //3、通过，放行
            return true;
        } catch (Exception ex) {
            //4、不通过，响应401状态码，并返回错误信息
            log.warn("token校验失败, 返回401: {}", ex.getMessage());
            response.setStatus(401);
            response.setContentType("application/json;charset=UTF-8");
            Map<String, Object> error = new HashMap<>();
            error.put("code", 0);
            error.put("msg", "用户未登录");
            response.getWriter().write(new ObjectMapper().writeValueAsString(error));
            return false;
        }
    }
}
