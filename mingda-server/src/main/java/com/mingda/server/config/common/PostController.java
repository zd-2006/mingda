package com.mingda.server.config.common;

import com.mingda.common.context.BaseContext;
import com.mingda.common.result.Result;
import com.mingda.pojo.entity.Post;
import com.mingda.pojo.entity.PostComment;
import com.mingda.server.mapper.PostCommentMapper;
import com.mingda.server.mapper.PostMapper;
import io.swagger.v3.oas.annotations.Operation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/post")
@Slf4j
public class PostController {

    @Autowired
    private PostMapper postMapper;
    @Autowired
    private PostCommentMapper postCommentMapper;

    // ==================== 发布帖子 ====================

    @PostMapping("/create")
    @Operation(summary = "发布帖子")
    public Result<Long> create(@RequestBody Map<String, Object> params) {
        Long userId = BaseContext.getCurrentId();
        log.info("【帖子】收到发布请求, userId={}, title={}", userId, params.get("title"));

        Post post = new Post();
        post.setUserId(userId);
        post.setTitle((String) params.get("title"));
        post.setContent((String) params.get("content"));
        post.setCategory((String) params.get("category"));
        post.setSubTag((String) params.get("subTag"));
        post.setAttitude((String) params.getOrDefault("attitude", "neutral"));
        post.setRating(new BigDecimal(params.getOrDefault("rating", "3").toString()));
        post.setImageUrl((String) params.getOrDefault("imageUrl", ""));
        post.setCommentCount(0);
        postMapper.insert(post);

        log.info("【帖子】发布成功, id={}, title={}", post.getId(), post.getTitle());
        return Result.success(post.getId());
    }

    // ==================== 帖子列表 ====================

    @GetMapping("/list")
    @Operation(summary = "获取帖子列表")
    public Result<List<Post>> list(
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "time") String sort,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {

        log.info("【帖子】获取列表, category={}, sort={}, page={}", category, sort, page);
        int offset = (page - 1) * pageSize;
        List<Post> list = postMapper.selectList(category, sort, offset, pageSize);
        log.info("【帖子】查询完成, 共{}条", list.size());
        return Result.success(list);
    }

    // ==================== 帖子详情 ====================

    @GetMapping("/{id}")
    @Operation(summary = "获取帖子详情")
    public Result<Post> detail(@PathVariable Long id) {
        log.info("【帖子】获取详情, id={}", id);
        Post post = postMapper.selectById(id);
        if (post == null) {
            log.warn("【帖子】帖子不存在, id={}", id);
            return Result.error("帖子不存在");
        }
        return Result.success(post);
    }

    // ==================== 帖子评论 ====================

    @GetMapping("/{id}/comments")
    @Operation(summary = "获取帖子评论")
    public Result<List<PostComment>> comments(@PathVariable Long id) {
        log.info("【帖子】获取评论, postId={}", id);
        List<PostComment> list = postCommentMapper.selectByPostId(id);
        log.info("【帖子】评论查询完成, postId={}, 共{}条", id, list.size());
        return Result.success(list);
    }

    @PostMapping("/{id}/comment")
    @Operation(summary = "发布帖子评论")
    public Result<String> addComment(@PathVariable Long id, @RequestBody Map<String, Object> params) {
        Long userId = BaseContext.getCurrentId();
        log.info("【帖子】收到评论, userId={}, postId={}", userId, id);

        Post post = postMapper.selectById(id);
        if (post == null) {
            log.warn("【帖子】帖子不存在, postId={}", id);
            return Result.error("帖子不存在");
        }

        String content = (String) params.get("content");
        if (content == null || content.trim().isEmpty()) {
            return Result.error("评论内容不能为空");
        }

        PostComment comment = new PostComment();
        comment.setPostId(id);
        comment.setUserId(userId);
        comment.setContent(content.trim());
        comment.setLikeCount(0);
        postCommentMapper.insert(comment);

        postMapper.incrementCommentCount(id);
        log.info("【帖子】评论成功, userId={}, postId={}, commentId={}", userId, id, comment.getId());

        return Result.success("评论成功");
    }
}
