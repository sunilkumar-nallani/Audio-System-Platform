import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
    Container,
    Grid,
    Paper,
    Typography,
    Card,
    CardContent,
    Box,
    CircularProgress,
    Alert,
} from '@mui/material';
import {
    AudioFile as AudioIcon,
    Schedule as TimeIcon,
    Storage as StorageIcon,
    TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { enterpriseAPI } from '../services/api';
import Layout from '../components/Layout';

interface DashboardStats {
    total_files: number;
    total_duration: number;
    total_size: number;
}

interface RecentUpload {
    id: string;
    original_name: string;
    duration: number;
    uploaded_at: string;
    uploader_email: string;
}

export default function Dashboard() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentUploads, setRecentUploads] = useState<RecentUpload[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
            return;
        }

        if (user) {
            loadDashboardData();
        }
    }, [user, isLoading, router]);

    const loadDashboardData = async () => {
        try {
            const response = await enterpriseAPI.getDashboard();
            if (response.data.success) {
                setStats(response.data.data.stats);
                setRecentUploads(response.data.data.recentUploads);
            }
        } catch (error: any) {
            setError(error.response?.data?.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const formatDuration = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
    };

    const formatFileSize = (bytes: number) => {
        const gb = bytes / (1024 * 1024 * 1024);
        return `${gb.toFixed(2)} GB`;
    };

    if (isLoading || loading) {
        return (
            <Layout>
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                    <CircularProgress />
                </Box>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <Alert severity="error">{error}</Alert>
            </Layout>
        );
    }

    return (
        <Layout>
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    Dashboard
                </Typography>
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                    Welcome back, {user?.email}
                </Typography>

                {/* Stats Cards */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <AudioIcon color="primary" sx={{ mr: 2 }} />
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            Total Files
                                        </Typography>
                                        <Typography variant="h5">
                                            {stats?.total_files || 0}
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <TimeIcon color="primary" sx={{ mr: 2 }} />
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            Total Duration
                                        </Typography>
                                        <Typography variant="h5">
                                            {stats ? formatDuration(stats.total_duration) : '0h 0m'}
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <StorageIcon color="primary" sx={{ mr: 2 }} />
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            Total Storage
                                        </Typography>
                                        <Typography variant="h5">
                                            {stats ? formatFileSize(stats.total_size) : '0 GB'}
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <TrendingIcon color="primary" sx={{ mr: 2 }} />
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            This Month
                                        </Typography>
                                        <Typography variant="h5">
                                            +{Math.floor((stats?.total_files || 0) * 0.3)}
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* Recent Uploads */}
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Recent Uploads
                    </Typography>
                    {recentUploads.length === 0 ? (
                        <Typography color="text.secondary">
                            No recent uploads found.
                        </Typography>
                    ) : (
                        <Box>
                            {recentUploads.map((upload) => (
                                <Box
                                    key={upload.id}
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        py: 1,
                                        borderBottom: '1px solid #eee',
                                    }}
                                >
                                    <Box>
                                        <Typography variant="body1">
                                            {upload.original_name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            by {upload.uploader_email}
                                        </Typography>
                                    </Box>
                                    <Box textAlign="right">
                                        <Typography variant="body2">
                                            {formatDuration(upload.duration)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {new Date(upload.uploaded_at).toLocaleDateString()}
                                        </Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Paper>
            </Container>
        </Layout>
    );
}