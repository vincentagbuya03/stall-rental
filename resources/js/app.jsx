import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { MotionConfig } from 'motion/react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from './Components/ui/Toast';
import { SmoothScrollProvider } from './lib/lenis';

const appName = import.meta.env.VITE_APP_NAME || 'Basista Public Market';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(
            <MotionConfig reducedMotion="user">
                <SmoothScrollProvider>
                    <ToastProvider>
                        <App {...props} />
                    </ToastProvider>
                </SmoothScrollProvider>
            </MotionConfig>,
        );
    },
    progress: {
        color: '#1f6a45',
        showSpinner: false,
    },
});
