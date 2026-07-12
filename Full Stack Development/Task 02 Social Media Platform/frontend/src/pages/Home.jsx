import React, { useState, useEffect } from 'react';
import api from '../api';
import PostCard from '../components/PostCard';

export default function Home() {
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState('');
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchPosts = async () => {
        try {
            const res = await api.get('/posts');
            setPosts(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching posts", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!newPost.trim()) return;
        try {
            await api.post('/posts', { content: newPost });
            setNewPost('');
            fetchPosts(); // refresh feed
        } catch (error) {
            console.error("Error creating post", error);
        }
    };

    if (loading) return <div className="container" style={{textAlign: 'center'}}>Loading feed...</div>;

    return (
        <div className="container">
            {token && (
                <div className="card create-post-card">
                    <form onSubmit={handleCreatePost}>
                        <div className="input-group">
                            <textarea 
                                className="input-field" 
                                placeholder="What's on your mind?" 
                                value={newPost}
                                onChange={(e) => setNewPost(e.target.value)}
                            ></textarea>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <button type="submit" className="btn">Post</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="feed">
                {posts.map(post => (
                    <PostCard key={post.id} post={post} onRefresh={fetchPosts} token={token} />
                ))}
            </div>
        </div>
    );
}
