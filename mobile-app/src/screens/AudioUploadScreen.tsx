import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import {
    Card,
    Title,
    Paragraph,
    Button,
    ProgressBar,
    ActivityIndicator
} from 'react-native-paper';

interface Props {
    navigation: any;
}

const AudioUploadScreen: React.FC<Props> = ({ navigation }) => {
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [selectedFile, setSelectedFile] = useState<any>(null);

    const selectFile = () => {
        // Simulate file selection
        setSelectedFile({
            name: 'my_audio_file.mp3',
            size: 8388608, // 8MB
            duration: 225 // 3:45
        });
        Alert.alert('File Selected', 'my_audio_file.mp3 selected successfully!');
    };

    const uploadFile = () => {
        if (!selectedFile) {
            Alert.alert('No File Selected', 'Please select an audio file first.');
            return;
        }

        setUploading(true);
        setProgress(0);

        // Simulate upload progress
        const interval = setInterval(() => {
            setProgress(prev => {
                const newProgress = prev + Math.random() * 0.1;
                if (newProgress >= 1) {
                    clearInterval(interval);
                    setUploading(false);
                    Alert.alert(
                        'Upload Complete!',
                        'Your audio file has been uploaded successfully.',
                        [{ text: 'OK', onPress: () => navigation.goBack() }]
                    );
                    return 1;
                }
                return newProgress;
            });
        }, 200);
    };

    const recordAudio = () => {
        Alert.alert('Coming Soon', 'Audio recording feature will be available in the next update!');
    };

    const formatFileSize = (bytes: number) => {
        const mb = bytes / (1024 * 1024);
        return `${mb.toFixed(1)} MB`;
    };

    const formatDuration = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title>Upload Audio File</Title>
                    <Paragraph style={styles.subtitle}>
                        Select an audio file to upload (Max 10 hours, 115MB)
                    </Paragraph>

                    {selectedFile && (
                        <View style={styles.fileInfo}>
                            <Paragraph><strong>File:</strong> {selectedFile.name}</Paragraph>
                            <Paragraph><strong>Size:</strong> {formatFileSize(selectedFile.size)}</Paragraph>
                            <Paragraph><strong>Duration:</strong> {formatDuration(selectedFile.duration)}</Paragraph>
                        </View>
                    )}

                    {uploading && (
                        <View style={styles.uploadProgress}>
                            <Paragraph>Uploading... {Math.round(progress * 100)}%</Paragraph>
                            <ProgressBar progress={progress} style={styles.progressBar} />
                        </View>
                    )}

                    <Button
                        mode="contained"
                        onPress={selectFile}
                        disabled={uploading}
                        style={styles.button}
                        icon="file-music"
                    >
                        Select Audio File
                    </Button>

                    <Button
                        mode="outlined"
                        onPress={recordAudio}
                        disabled={uploading}
                        style={styles.button}
                        icon="microphone"
                    >
                        Record Audio
                    </Button>

                    {selectedFile && (
                        <Button
                            mode="contained"
                            onPress={uploadFile}
                            disabled={uploading}
                            style={[styles.button, styles.uploadButton]}
                            icon="upload"
                        >
                            {uploading ? <ActivityIndicator color="white" /> : 'Upload File'}
                        </Button>
                    )}
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Content>
                    <Title>Supported Formats</Title>
                    <Paragraph>• MP3, WAV, M4A, AAC, FLAC</Paragraph>
                    <Paragraph>• Maximum duration: 10 hours</Paragraph>
                    <Paragraph>• Maximum bitrate: 256 kbps</Paragraph>
                    <Paragraph>• Maximum file size: 115 MB</Paragraph>
                </Card.Content>
            </Card>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f5f5f5',
    },
    card: {
        marginBottom: 16,
    },
    subtitle: {
        marginBottom: 20,
        color: '#666',
    },
    fileInfo: {
        backgroundColor: '#f0f0f0',
        padding: 16,
        borderRadius: 8,
        marginBottom: 20,
    },
    uploadProgress: {
        marginBottom: 20,
    },
    progressBar: {
        marginTop: 8,
        height: 8,
    },
    button: {
        marginVertical: 8,
        paddingVertical: 8,
    },
    uploadButton: {
        backgroundColor: '#4caf50',
    },
});

export default AudioUploadScreen;