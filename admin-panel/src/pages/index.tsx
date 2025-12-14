import { useState } from 'react';
import {
    Container,
    Paper,
    Typography,
    Box,
    Tabs,
    Tab,
    Button,
    TextField,
    Grid,
    Card,
    CardContent,
    Alert,
} from '@mui/material';
import { adminAPI } from '../services/api';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`admin-tabpanel-${index}`}
            aria-labelledby={`admin-tab-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
        </div>
    );
}

export default function AdminPanel() {
    const [tabValue, setTabValue] = useState(0);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Enterprise creation form
    const [enterpriseForm, setEnterpriseForm] = useState({
        enterpriseName: '',
        contactEmail: '',
        contactPhone: '',
        adminEmail: '',
        adminPassword: '',
        subscriptionTier: 'basic'
    });

    // Category creation form
    const [categoryForm, setCategoryForm] = useState({
        name: '',
        description: '',
        parentId: ''
    });

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
        setMessage('');
        setError('');
    };

    const handleCreateEnterprise = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await adminAPI.createEnterprise(enterpriseForm);
            if (response.data.success) {
                setMessage('Enterprise created successfully!');
                setEnterpriseForm({
                    enterpriseName: '',
                    contactEmail: '',
                    contactPhone: '',
                    adminEmail: '',
                    adminPassword: '',
                    subscriptionTier: 'basic'
                });
            }
        } catch (error: any) {
            setError(error.response?.data?.message || 'Failed to create enterprise');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await adminAPI.createCategory(categoryForm);
            if (response.data.success) {
                setMessage('Category created successfully!');
                setCategoryForm({
                    name: '',
                    description: '',
                    parentId: ''
                });
            }
        } catch (error: any) {
            setError(error.response?.data?.message || 'Failed to create category');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                Admin Panel
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                Manage enterprises, categories, and system settings
            </Typography>

            <Paper sx={{ width: '100%', mt: 3 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs value={tabValue} onChange={handleTabChange}>
                        <Tab label="Create Enterprise" />
                        <Tab label="Create Category" />
                        <Tab label="ID Verification" />
                        <Tab label="System Stats" />
                    </Tabs>
                </Box>

                {message && (
                    <Alert severity="success" sx={{ m: 2 }}>
                        {message}
                    </Alert>
                )}

                {error && (
                    <Alert severity="error" sx={{ m: 2 }}>
                        {error}
                    </Alert>
                )}

                <TabPanel value={tabValue} index={0}>
                    <Typography variant="h6" gutterBottom>
                        Create New Enterprise
                    </Typography>
                    <Box component="form" onSubmit={handleCreateEnterprise}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Enterprise Name"
                                    value={enterpriseForm.enterpriseName}
                                    onChange={(e) => setEnterpriseForm({
                                        ...enterpriseForm,
                                        enterpriseName: e.target.value
                                    })}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Contact Email"
                                    type="email"
                                    value={enterpriseForm.contactEmail}
                                    onChange={(e) => setEnterpriseForm({
                                        ...enterpriseForm,
                                        contactEmail: e.target.value
                                    })}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Contact Phone"
                                    value={enterpriseForm.contactPhone}
                                    onChange={(e) => setEnterpriseForm({
                                        ...enterpriseForm,
                                        contactPhone: e.target.value
                                    })}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Admin Email"
                                    type="email"
                                    value={enterpriseForm.adminEmail}
                                    onChange={(e) => setEnterpriseForm({
                                        ...enterpriseForm,
                                        adminEmail: e.target.value
                                    })}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Admin Password"
                                    type="password"
                                    value={enterpriseForm.adminPassword}
                                    onChange={(e) => setEnterpriseForm({
                                        ...enterpriseForm,
                                        adminPassword: e.target.value
                                    })}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={loading}
                                    sx={{ mt: 2 }}
                                >
                                    Create Enterprise
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                    <Typography variant="h6" gutterBottom>
                        Create Audio Category
                    </Typography>
                    <Box component="form" onSubmit={handleCreateCategory}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Category Name"
                                    value={categoryForm.name}
                                    onChange={(e) => setCategoryForm({
                                        ...categoryForm,
                                        name: e.target.value
                                    })}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Description"
                                    multiline
                                    rows={3}
                                    value={categoryForm.description}
                                    onChange={(e) => setCategoryForm({
                                        ...categoryForm,
                                        description: e.target.value
                                    })}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={loading}
                                    sx={{ mt: 2 }}
                                >
                                    Create Category
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                    <Typography variant="h6" gutterBottom>
                        ID Verification Queue
                    </Typography>
                    <Typography color="text.secondary">
                        ID verification management will be implemented here.
                    </Typography>
                </TabPanel>

                <TabPanel value={tabValue} index={3}>
                    <Typography variant="h6" gutterBottom>
                        System Statistics
                    </Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <Card>
                                <CardContent>
                                    <Typography color="text.secondary" gutterBottom>
                                        Total Enterprises
                                    </Typography>
                                    <Typography variant="h4">
                                        0
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Card>
                                <CardContent>
                                    <Typography color="text.secondary" gutterBottom>
                                        Total Users
                                    </Typography>
                                    <Typography variant="h4">
                                        0
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Card>
                                <CardContent>
                                    <Typography color="text.secondary" gutterBottom>
                                        Total Audio Files
                                    </Typography>
                                    <Typography variant="h4">
                                        0
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </TabPanel>
            </Paper>
        </Container>
    );
}