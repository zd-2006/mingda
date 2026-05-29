package com.mingda.server.controller.user;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mingda.common.context.BaseContext;
import com.mingda.common.properties.JwtProperties;
import com.mingda.common.properties.WechatProperties;
import com.mingda.common.result.Result;
import com.mingda.common.utils.JwtUtil;
import com.mingda.pojo.entity.User;
import com.mingda.server.service.UserselvesService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/user/userselves")
@Slf4j
public class UserselvesController {
    @Autowired
    private UserselvesService userselvesService;
    @Autowired
    private JwtProperties jwtProperties;
    @Autowired
    private WechatProperties wechatProperties;
    @Autowired
    private RestTemplate restTemplate;

    // 随机昵称前缀
    private static final String NICKNAME_PREFIX = "一鸣惊民";
    private static final String NICKNAME_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    private static final Random RANDOM = new Random();

    private String generateNickname() {
        StringBuilder sb = new StringBuilder(NICKNAME_PREFIX);
        for (int i = 0; i < 4; i++) {
            sb.append(NICKNAME_CHARS.charAt(RANDOM.nextInt(NICKNAME_CHARS.length())));
        }
        return sb.toString();
    }

    @PostMapping("/login")
    @Operation(summary = "用户登录")
    public Result<Map<String, Object>> login(@RequestBody Map<String, Object> params) {
        log.info("用户登录:{}", params);

        String code = (String) params.get("code");

        String openid;
        String url = "https://api.weixin.qq.com/sns/jscode2session?appid={appid}&secret={secret}&js_code={code}&grant_type=authorization_code";
        Map<String, Object> resp = null;
        try {
            String body = restTemplate.getForObject(url, String.class,
                    wechatProperties.getAppid(), wechatProperties.getSecret(), code);
            log.info("微信API响应: {}", body);
            if (body != null) {
                ObjectMapper mapper = new ObjectMapper();
                resp = mapper.readValue(body, new TypeReference<Map<String, Object>>() {});
            }
        } catch (Exception e) {
            log.error("微信API调用异常: {}", e.getMessage());
        }

        if (resp != null && resp.get("openid") != null) {
            openid = (String) resp.get("openid");
        } else {
            log.warn("微信API未返回openid，使用降级模式 resp={}", resp);
            openid = (String) params.get("openid");
            if (openid == null || openid.isEmpty()) {
                return Result.error("微信登录失败，请检查appid/secret配置或网络");
            }
        }

        // 构造用户并登录
        User user = new User();
        user.setOpenid(openid);
        user.setNickname((String) params.get("nickname"));
        user.setAvatar((String) params.get("avatar"));
        user.setRole("user");
        user.setStatus(1);
        User loginUser = userselvesService.login(user);

        // 新用户没有昵称，自动生成随机昵称
        if (loginUser.getNickname() == null || loginUser.getNickname().isEmpty()) {
            loginUser.setNickname(generateNickname());
            userselvesService.updateById(loginUser);
        }

        // 生成JWT
        Map<String, Object> claims = new HashMap<>();
        claims.put("UserId", loginUser.getId());
        String token = JwtUtil.createToken(
                jwtProperties.getUserSecretKey(),
                jwtProperties.getUserTtl(),
                claims
        );

        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        data.put("user", loginUser);
        return Result.success(data);
    }

    @GetMapping("/profile")
    @Operation(summary = "获取个人资料")
    public Result<User> getProfile() {
        Long userId = BaseContext.getCurrentId();
        User user = userselvesService.getById(userId);
        return Result.success(user);
    }

    @PutMapping("/profile")
    @Operation(summary = "修改个人资料")
    public Result<String> updateProfile(@RequestBody Map<String, Object> params) {
        Long userId = BaseContext.getCurrentId();
        User user = new User();
        user.setId(userId);
        if (params.get("nickname") != null) {
            user.setNickname((String) params.get("nickname"));
        }
        if (params.get("avatar") != null) {
            user.setAvatar((String) params.get("avatar"));
        }
        if (params.get("gender") != null) {
            user.setGender((Integer) params.get("gender"));
        }
        userselvesService.updateById(user);
        return Result.success("修改成功");
    }
}
