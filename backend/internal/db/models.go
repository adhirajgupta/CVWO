package db

import "time"

type User struct {
	ID           string
	Username     string
	PasswordHash string
	CreatedAt    time.Time
}

type Topic struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"createdAt"`
	PostsCount  int       `json:"postsCount"`
	UserID      string    `json:"userId"`
	AuthorName  string    `json:"authorName"`
}

type PostSummary struct {
	ID           string    `json:"id"`
	TopicID      string    `json:"topicId"`
	Heading      string    `json:"heading"`
	Excerpt      string    `json:"excerpt"`
	LikeCount    int       `json:"likeCount"`
	CommentCount int       `json:"commentCount"`
	CreatedAt    time.Time `json:"createdAt"`
	AuthorID     string    `json:"authorId"`
	AuthorName   string    `json:"authorName"`
	State        string    `json:"state"`
}

type PostDetail struct {
	ID           string    `json:"id"`
	TopicID      string    `json:"topicId"`
	Heading      string    `json:"heading"`
	Content      string    `json:"content"`
	LikeCount    int       `json:"likeCount"`
	CommentCount int       `json:"commentCount"`
	CreatedAt    time.Time `json:"createdAt"`
	AuthorID     string    `json:"authorId"`
	AuthorName   string    `json:"authorName"`
	State        string    `json:"state"`
}

type Comment struct {
	ID        string    `json:"id"`
	PostID    string    `json:"postId"`
	UserID    string    `json:"userId"`
	Author    string    `json:"author"`
	Content   string    `json:"content"`
	CreatedAt time.Time `json:"createdAt"`
	ParentID  *string   `json:"parentId,omitempty"`
}

type UserComment struct {
	ID          string    `json:"id"`
	PostID      string    `json:"postId"`
	UserID      string    `json:"userId"`
	Author      string    `json:"author"`
	Content     string    `json:"content"`
	CreatedAt   time.Time `json:"createdAt"`
	ParentID    *string   `json:"parentId,omitempty"`
	PostHeading string    `json:"postHeading"`
}
