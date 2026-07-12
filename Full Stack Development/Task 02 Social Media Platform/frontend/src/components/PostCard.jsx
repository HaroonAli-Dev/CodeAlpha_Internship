import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Heart, MessageCircle, Send } from 'lucide-react';

export default function PostCard({ post, profileUser, onRefresh, token }) {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const displayUser = profileUser || { username: post.username, avatar: post.avatar };

  const fetchComments = async () => {
    try {
      const res = await api.get(`/posts/${post.id}/comments`);
      setComments(res.data);
    } catch (error) {
      console.error('Error fetching comments', error);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [post.id]);

  const handleLike = async () => {
    if (!token) return alert('Please login to like posts');
    try {
      await api.post(`/posts/${post.id}/like`);
      onRefresh?.();
    } catch (error) {
      console.error('Error liking post', error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!token) return alert('Please login to comment');
    if (!commentText.trim()) return;

    try {
      await api.post(`/posts/${post.id}/comments`, { content: commentText });
      setCommentText('');
      fetchComments();
      onRefresh?.();
    } catch (error) {
      console.error('Error adding comment', error);
    }
  };

  return (
    <div className="card">
      <div className="post-header">
        <img src={displayUser.avatar} alt={displayUser.username} className="avatar" />
        <div className="post-meta">
          <h3>
            <Link to={`/profile/${displayUser.username}`} style={{ color: 'var(--text-main)', textDecoration: 'none' }}>
              {displayUser.username}
            </Link>
          </h3>
          <span>{new Date(post.created_at).toLocaleString()}</span>
        </div>
      </div>

      <div className="post-content">{post.content}</div>

      <div className="post-actions">
        <button className="action-btn" onClick={handleLike}>
          <Heart size={18} /> {post.likes_count}
        </button>
        <button className="action-btn" type="button">
          <MessageCircle size={18} /> {post.comments_count}
        </button>
      </div>

      <div className="comments-section">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="comment">
              <img src={comment.avatar} alt={comment.username} className="avatar" />
              <div className="comment-content">
                <strong>{comment.username}</strong>
                <p>{comment.content}</p>
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No comments yet.</p>
        )}

        <form onSubmit={handleCommentSubmit}>
          <div className="input-group" style={{ marginBottom: '0.75rem' }}>
            <textarea
              className="input-field"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </div>
          <button type="submit" className="btn" style={{ padding: '0.6rem 1rem' }}>
            <Send size={16} /> Comment
          </button>
        </form>
      </div>
    </div>
  );
}
