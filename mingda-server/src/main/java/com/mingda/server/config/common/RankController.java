package com.mingda.server.config.common;

import com.mingda.common.context.BaseContext;
import com.mingda.common.result.Result;
import com.mingda.pojo.entity.RankComment;
import com.mingda.pojo.entity.RankItem;
import com.mingda.pojo.entity.RankRating;
import com.mingda.server.mapper.RankCommentMapper;
import com.mingda.server.mapper.RankItemMapper;
import com.mingda.server.mapper.RankRatingMapper;
import io.swagger.v3.oas.annotations.Operation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@RestController
@RequestMapping("/rank")
@Slf4j
public class RankController {

    @Autowired
    private RankItemMapper rankItemMapper;
    @Autowired
    private RankRatingMapper rankRatingMapper;
    @Autowired
    private RankCommentMapper rankCommentMapper;

    // ==================== 获取榜单 ====================

    @GetMapping("/list")
    @Operation(summary = "获取排行榜列表")
    public Result<List<RankItem>> list(@RequestParam String category) {
        log.info("【榜单】获取列表, category={}", category);
        List<RankItem> list = rankItemMapper.selectByCategory(category);
        log.info("【榜单】查询完成, category={}, 共{}条", category, list.size());
        return Result.success(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取排行榜条目详情")
    public Result<RankItem> detail(@PathVariable Long id) {
        log.info("【榜单】获取条目详情, id={}", id);
        RankItem item = rankItemMapper.selectById(id);
        if (item == null) {
            log.warn("【榜单】条目不存在, id={}", id);
            return Result.error("条目不存在");
        }
        log.info("【榜单】条目详情: name={}, rating={}", item.getName(), item.getRating());
        return Result.success(item);
    }

    // ==================== 发布评分 ====================

    @PostMapping("/{id}/rate")
    @Operation(summary = "用户评分")
    public Result<String> rate(@PathVariable Long id, @RequestBody Map<String, Object> params) {
        Long userId = BaseContext.getCurrentId();
        log.info("【评分】收到评分请求, userId={}, itemId={}, params={}", userId, id, params);

        RankItem item = rankItemMapper.selectById(id);
        if (item == null) {
            log.warn("【评分】条目不存在, itemId={}", id);
            return Result.error("条目不存在");
        }
        log.info("【评分】条目存在, name={}", item.getName());

        // 检查是否已评过
        RankRating existing = rankRatingMapper.selectByUserAndItem(userId, id);
        if (existing != null) {
            log.warn("【评分】用户已评价过, userId={}, itemId={}", userId, id);
            return Result.error("你已经评价过了");
        }

        BigDecimal score = new BigDecimal(params.get("score").toString());
        if (score.compareTo(BigDecimal.ZERO) < 0 || score.compareTo(new BigDecimal("10")) > 0) {
            log.warn("【评分】分数不合法, score={}", score);
            return Result.error("评分范围0-10");
        }

        // 插入评分记录
        RankRating rating = new RankRating();
        rating.setItemId(id);
        rating.setUserId(userId);
        rating.setScore(score);
        rating.setContent((String) params.getOrDefault("content", ""));
        rankRatingMapper.insert(rating);
        log.info("【评分】评分记录插入成功, userId={}, itemId={}, score={}", userId, id, score);

        // 重新计算平均分
        BigDecimal avg = rankRatingMapper.avgScoreByItemId(id);
        int count = rankRatingMapper.countByItemId(id);
        rankItemMapper.updateRating(id, avg.setScale(1, RoundingMode.HALF_UP), count);
        log.info("【评分】均分更新完成, itemId={}, newAvg={}, count={}", id, avg.setScale(1, RoundingMode.HALF_UP), count);

        return Result.success("评价成功");
    }

    // ==================== 查看评分列表 ====================

    @GetMapping("/{id}/ratings")
    @Operation(summary = "获取条目的所有评价")
    public Result<List<RankRating>> ratings(@PathVariable Long id) {
        log.info("【评分】获取评分列表, itemId={}", id);
        List<RankRating> list = rankRatingMapper.selectByItemId(id);
        log.info("【评分】评分列表查询完成, itemId={}, 共{}条", id, list.size());
        return Result.success(list);
    }

    // ==================== 发布评论/回复 ====================

    @PostMapping("/{id}/comment")
    @Operation(summary = "发布评论")
    public Result<String> comment(@PathVariable Long id, @RequestBody Map<String, Object> params) {
        Long userId = BaseContext.getCurrentId();
        log.info("【评论】收到评论请求, userId={}, itemId={}, params={}", userId, id, params);

        RankItem item = rankItemMapper.selectById(id);
        if (item == null) {
            log.warn("【评论】条目不存在, itemId={}", id);
            return Result.error("条目不存在");
        }

        String content = (String) params.get("content");
        if (content == null || content.trim().isEmpty()) {
            log.warn("【评论】评论内容为空, userId={}", userId);
            return Result.error("评论内容不能为空");
        }

        Long parentId = Long.valueOf(params.getOrDefault("parentId", "0").toString());
        RankComment comment = new RankComment();
        comment.setItemId(id);
        comment.setUserId(userId);
        comment.setContent(content.trim());
        comment.setParentId(parentId);
        rankCommentMapper.insert(comment);
        log.info("【评论】评论插入成功, userId={}, itemId={}, parentId={}, type={}",
                userId, id, parentId, parentId == 0 ? "新讨论" : "回复");

        return Result.success("评论成功");
    }

    // ==================== 查看评论列表 ====================

    @GetMapping("/{id}/comments")
    @Operation(summary = "获取评论列表")
    public Result<List<RankComment>> comments(@PathVariable Long id) {
        log.info("【评论】获取评论列表, itemId={}", id);
        List<RankComment> list = rankCommentMapper.selectByItemId(id);
        log.info("【评论】顶级评论{}条, 开始加载回复...", list.size());
        // 为每条顶级评论加载回复
        for (RankComment c : list) {
            List<RankComment> replies = rankCommentMapper.selectReplies(c.getId());
            c.setReplies(replies);
        }
        log.info("【评论】评论列表加载完成, itemId={}, 共{}条", id, list.size());
        return Result.success(list);
    }

    // ==================== 创建评分条目 ====================

    @PostMapping("/create")
    @Operation(summary = "创建评分条目")
    public Result<Long> create(@RequestBody Map<String, Object> params) {
        Long userId = BaseContext.getCurrentId();
        log.info("【创建条目】收到创建请求, userId={}, params={}", userId, params);

        RankItem item = new RankItem();
        item.setName((String) params.get("name"));
        item.setCategory((String) params.get("category"));
        item.setDescription((String) params.getOrDefault("description", ""));
        item.setImage((String) params.getOrDefault("image", ""));
        item.setRating(new BigDecimal(params.getOrDefault("rating", "5.0").toString()));
        item.setRatingCount(0);
        rankItemMapper.insert(item);
        log.info("【创建条目】创建成功, name={}, category={}, id={}", item.getName(), item.getCategory(), item.getId());

        return Result.success(item.getId());
    }
}
