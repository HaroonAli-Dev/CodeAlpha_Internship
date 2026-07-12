import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import PostCard from '../components/PostCard';

export default function Profile() {
    const { username } = useParams();
    const [profile, setProfile] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [loading, setLoading] = useState(true);
    const currentUser = JSON.parse(localStorage.getItem('user'));

    const fetchProfile = async () => {
        try {
            const res = await api.get(`/users/${username}`);
            setProfile(res.data);
            
            if (currentUser && currentUser.username !== username) {
                const followRes = await api.get(`/users/${res.data.id}/is-following`);
                setIsFollowing(followRes.data.isFollowing);
            }
            setLoading(false);
        } catch (error) {
            console.error("Error fetching profile", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [username]);

    const handleFollowToggle = async () => {
        if (!currentUser) return alert("Please login to follow users");
        try {
            const res = await api.post(`/users/${profile.id}/follow`);
            setIsFollowing(res.data.isFollowing);
            fetchProfile(); // Update follower counts
        } catch (error) {
            console.error("Error following/unfollowing", error);
        }
    };

    if (loading) return <div className="container" style={{textAlign: 'center'}}>Loading profile...</div>;
    if (!profile) return <div className="container" style={{textAlign: 'center'}}>User not found.</div>;

    const isOwnProfile = currentUser && currentUser.username === profile.username;

    return (
        <div className="container">
            <div className="profile-header">
                <img src={profile.avatar} alt={profile.username} className="profile-avatar" />
                <h2>@{profile.username}</h2>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{profile.bio || 'No bio yet.'}</p>
                
                <div className="profile-stats">
                    <div className="stat-item">
                        <span className="stat-value">{profile.followers_count}</span>
                        <span className="stat-label">Followers</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{profile.following_count}</span>
                        <span className="stat-label">Following</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{profile.posts.length}</span>
                        <span className="stat-label">Posts</span>
                    </div>
                </div>

                {!isOwnProfile && currentUser && (
                    <button 
                        className={`btn ${isFollowing ? 'btn-outline' : ''}`} 
                        onClick={handleFollowToggle}
                    >
                        {isFollowing ? 'Unfollow' : 'Follow'}
                    </button>
                )}
            </div>

            <h3 style={{ marginBottom: '1.5rem' }}>Posts</h3>
            <div className="feed">
                {profile.posts.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No posts yet.</p>
                ) : (
                    profile.posts.map(post => (
                        <PostCard key={post.id} post={{ ...post, username: profile.username, avatar: profile.avatar }} profileUser={profile} onRefresh={fetchProfile} token={currentUser ? localStorage.getItem('token') : null} />
                    ))
                )}
            </div>
        </div>
    );
}
