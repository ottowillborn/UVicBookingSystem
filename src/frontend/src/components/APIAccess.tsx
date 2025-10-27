import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader } from "./PageHeader";
import { decodeClaims } from '../lib/auth';  
import { api } from '../lib/api';
import { Key, ShieldCheck, Loader2, Clipboard, Eye, EyeOff, CheckCircle2, Trash2 } from 'lucide-react';
import { useConfirmModal } from "../hooks/useConfirmModal";

type Role = 'staff' | 'registrar' | 'admin';

export default function APIAccessPage() {

    // who am i
    const claims = useMemo(() => decodeClaims(localStorage.getItem('access_token')), []);
    const role = (claims?.permission as Role) || 'staff';

    // Local state for header controls
    const [selectedDate, setSelectedDate] = useState<string>("");
    const [bookingsLoading, setBookingsLoading] = useState(false);
    const [bookingsError, setBookingsError] = useState<string | null>(null);

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        window.location.replace('/');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <PageHeader
                role={role}
                title="API Access"
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
                showRoomInfo={false}
                roomsLoading={false}
                roomsError={null}
                bookingsLoading={bookingsLoading}
                bookingsError={bookingsError}
                handleLogout={handleLogout}
                setClock={false}
            />
            {/* Main Content */}
            <main className="max-w-screen-2xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <ShieldCheck className="w-5 h-5 text-blue-600" />
                        <h2 className="text-xl font-semibold">Generate API Access Key</h2>
                    </div>
                    <p className="text-gray-600 mb-4">
                        Generate a personal access key to use with the API. Store it securely. You may only see it once after creation.
                    </p>
                    <GenerateApiKeyWidget />
                </div>
            </main>
        </div>
    );
}

function GenerateApiKeyWidget() {
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [accessKey, setAccessKey] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [reveal, setReveal] = useState(false);
    const [hasExisting, setHasExisting] = useState<boolean | null>(null);
    const { showConfirm, ConfirmModal } = useConfirmModal();

    // Backend routes (generated in ApiController)
    const GENERATE_ENDPOINT = '/api/generate-key'; // POST
    const STATUS_ENDPOINT = '/api/has-key';         // GET (placeholder until implemented)
    const REVOKE_ENDPOINT = '/api/revoke-key';     // DELETE (placeholder until implemented)

    useEffect(() => {
        (async () => {
            try {
                const res = await api.get(STATUS_ENDPOINT);
                const has = Boolean(res?.data?.hasKey ?? res?.data?.exists ?? res?.data?.has_api_key);
                setHasExisting(has);
            } catch {
                // If status endpoint not implemented yet, assume unknown -> hide revoke until generated
                setHasExisting(false);
            }
        })();
    }, []);

    async function onGenerate() {
        setGenerating(true);
        setError(null);
        setAccessKey(null);
        setCopied(false);
        try {
            const res = await api.post(GENERATE_ENDPOINT, {});
            const key = res?.data?.accessKey || res?.data?.apiKey || res?.data?.key || res?.data?.token || null;
            if (!key) throw new Error('No access key returned by server');
            setAccessKey(key);
        } catch (e: any) {
            setError(e?.response?.data?.message || e?.message || 'Failed to generate access key');
        } finally {
            setGenerating(false);
        }
    }

    async function onCopy() {
        if (!accessKey) return;
        await navigator.clipboard.writeText(accessKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    async function onRevoke() {
        showConfirm(
            'Revoke and delete your current API key? This cannot be undone.',
            'Delete API Key',
            async () => {
                setGenerating(true);
                setError(null);
                try {
                    await api.delete(REVOKE_ENDPOINT);
                    setAccessKey(null);
                    setHasExisting(false);
                } catch (e: any) {
                    setError(e?.response?.data?.message || e?.message || 'Failed to revoke access key');
                } finally {
                    setGenerating(false);
                }
            }
        );
    }

    return (
        <>
            {ConfirmModal}
            <div>
            {error && (
                <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">
                    <span className="font-medium">Error:</span> {error}
                </div>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <button
                    onClick={onGenerate}
                    disabled={generating}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-lg hover:from-blue-700 hover:to-cyan-600 disabled:opacity-60 flex items-center gap-2"
                >
                    {generating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Key className="w-4 h-4" />
                    )}
                    {generating ? 'Generating…' : 'Generate New Key'}
                </button>

                {(hasExisting || accessKey) && (
                    <button
                        onClick={onRevoke}
                        disabled={generating}
                        className="px-4 py-2 bg-white text-red-600 rounded-lg border border-red-300 hover:bg-red-50 disabled:opacity-60 flex items-center gap-2"
                        title="Revoke/Delete existing key"
                    >
                        <Trash2 className="w-4 h-4" />
                        Delete Key
                    </button>
                )}

                {accessKey && (
                    <div className="w-full sm:w-auto flex-1 sm:flex-initial">
                        <label className="block text-xs text-gray-600 mb-1">Your new access key</label>
                        <div className="flex items-center gap-2">
                            <code className="block w-full sm:w-96 truncate bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm">
                                {reveal ? accessKey : '•'.repeat(Math.min(24, accessKey.length)) + (accessKey.length > 24 ? '…' : '')}
                            </code>
                            <button
                                onClick={() => setReveal(v => !v)}
                                className="p-2 bg-gray-100 hover:bg-gray-200 rounded border border-gray-200"
                                title={reveal ? 'Hide' : 'Show'}
                            >
                                {reveal ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            <button
                                onClick={onCopy}
                                className="p-2 bg-gray-100 hover:bg-gray-200 rounded border border-gray-200"
                                title="Copy to clipboard"
                            >
                                {copied ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Store this key securely. You may not be able to view it again.</p>
                    </div>
                )}
            </div>
            </div>
        </>
    );
}