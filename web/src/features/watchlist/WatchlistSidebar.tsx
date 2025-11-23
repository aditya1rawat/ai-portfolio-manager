import { useEffect, useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  MoreHorizontal, 
  Trash2,
  ListPlus,
  Search,
  GripVertical
} from 'lucide-react';
import type { Watchlist } from '@/types';
import { SectorItem, getMockAssetData } from '@/features/market';

const DEFAULT_LISTS: Watchlist[] = [
    {
        id: 'default-mag7',
        name: 'Magnificent 7',
        isSystem: true,
        isExpanded: true,
        items: ['GOOGL', 'AMZN', 'AAPL', 'META', 'MSFT', 'NVDA', 'TSLA']
    }
];

export const WatchlistSidebar = ({ onSelectAsset }: { onSelectAsset?: (ticker: string) => void }) => {
    const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
    const [isCreating, setIsCreating] = useState(false);
    const [newListName, setNewListName] = useState('');
    const [addingAssetTo, setAddingAssetTo] = useState<string | null>(null);
    const [newAssetTicker, setNewAssetTicker] = useState('');
    
    // Drag and Drop State
    const [draggedItem, setDraggedItem] = useState<{ listId: string, index: number } | null>(null);

    // Load from local storage
    useEffect(() => {
        const saved = localStorage.getItem('marketmind_watchlists');
        if (saved) {
            try {
                setWatchlists(JSON.parse(saved));
            } catch (e) {
                setWatchlists(DEFAULT_LISTS);
            }
        } else {
            setWatchlists(DEFAULT_LISTS);
        }
    }, []);

    // Save to local storage
    useEffect(() => {
        if (watchlists.length > 0) {
            localStorage.setItem('marketmind_watchlists', JSON.stringify(watchlists));
        }
    }, [watchlists]);

    const toggleList = (id: string) => {
        setWatchlists(prev => prev.map(list => 
            list.id === id ? { ...list, isExpanded: !list.isExpanded } : list
        ));
    };

    const handleCreateList = () => {
        if (!newListName.trim()) {
            setIsCreating(false);
            return;
        }
        const newList: Watchlist = {
            id: `list-${Date.now()}`,
            name: newListName,
            items: [],
            isExpanded: true
        };
        setWatchlists([...watchlists, newList]);
        setNewListName('');
        setIsCreating(false);
    };

    const handleDeleteList = (id: string) => {
        if (window.confirm('Delete this watchlist?')) {
            setWatchlists(prev => prev.filter(l => l.id !== id));
        }
    };

    const handleAddAsset = (listId: string) => {
        if (!newAssetTicker.trim()) return;
        setWatchlists(prev => prev.map(list => {
            if (list.id === listId && !list.items.includes(newAssetTicker.toUpperCase())) {
                // Prepend to top of list
                return { ...list, items: [newAssetTicker.toUpperCase(), ...list.items] };
            }
            return list;
        }));
        setNewAssetTicker('');
        setAddingAssetTo(null);
    };

    const handleRemoveAsset = (listId: string, ticker: string) => {
        setWatchlists(prev => prev.map(list => {
            if (list.id === listId) {
                return { ...list, items: list.items.filter(i => i !== ticker) };
            }
            return list;
        }));
    };

    // --- Drag and Drop Handlers ---

    const onDragStart = (e: React.DragEvent, listId: string, index: number) => {
        setDraggedItem({ listId, index });
        // Set effect allowed
        e.dataTransfer.effectAllowed = "move";
        // Optional: Set drag image or data if needed, but state is enough for internal dnd
    };

    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault(); // Necessary to allow dropping
    };

    const onDrop = (e: React.DragEvent, targetListId: string, targetIndex?: number) => {
        e.preventDefault();
        if (!draggedItem) return;

        const sourceList = watchlists.find(l => l.id === draggedItem.listId);
        const targetList = watchlists.find(l => l.id === targetListId);
        
        if (!sourceList || !targetList) {
            setDraggedItem(null);
            return;
        }

        const itemToMove = sourceList.items[draggedItem.index];

        setWatchlists(prev => {
            // Clone state deeply enough
            let newLists = [...prev];

            // 1. Remove from Source
            if (draggedItem.listId === targetListId) {
                // Same List Reorder
                newLists = newLists.map(list => {
                    if (list.id === draggedItem.listId) {
                        const newItems = [...list.items];
                        // Remove current
                        newItems.splice(draggedItem.index, 1);
                        
                        // Calculate insert index
                        // If we drop on the header (targetIndex undefined), add to top (0)
                        let insertAt = targetIndex !== undefined ? targetIndex : 0;
                        
                        // If we removed an item from before the target index, the target index shifts down by 1
                        if (draggedItem.index < insertAt) {
                            insertAt -= 1;
                        }
                        
                        newItems.splice(insertAt, 0, itemToMove);
                        return { ...list, items: newItems };
                    }
                    return list;
                });
            } else {
                // Different List Move
                // Remove from source
                newLists = newLists.map(list => {
                    if (list.id === draggedItem.listId) {
                        const newItems = list.items.filter((_, i) => i !== draggedItem.index);
                        return { ...list, items: newItems };
                    }
                    return list;
                });

                // Add to target
                newLists = newLists.map(list => {
                    if (list.id === targetListId) {
                        const newItems = [...list.items];
                        // Prevent duplicates if moving to another list
                        if (!newItems.includes(itemToMove)) {
                            // If targetIndex is undefined (dropped on header), add to top
                            const insertAt = targetIndex !== undefined ? targetIndex : 0;
                            newItems.splice(insertAt, 0, itemToMove);
                        }
                        return { ...list, items: newItems };
                    }
                    return list;
                });
            }

            return newLists;
        });

        setDraggedItem(null);
    };

    return (
        <div className="w-72 space-y-6 shrink-0 h-full flex flex-col">
            <div className="flex items-center justify-between text-slate-200 mb-2">
                <div className="flex items-center gap-2 font-medium">
                    Lists
                </div>
                <div className="flex gap-2 text-slate-500">
                    <MoreHorizontal size={16} className="cursor-pointer hover:text-white" />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
                {watchlists.map(list => (
                    <div 
                        key={list.id} 
                        className="space-y-1"
                        onDragOver={onDragOver}
                        onDrop={(e) => {
                            // If dropped on the container/header but not a specific item, 
                            // we treat it as adding to the top (index 0) or just moving to the list.
                            // We prevent propagation if handled by an item, but here we catch bubbles.
                            // To distinguish, we stop propagation in item drop.
                            onDrop(e, list.id);
                        }}
                    >
                        <div className="group flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
                            <div 
                                className="flex items-center gap-2 cursor-pointer hover:text-white"
                                onClick={() => toggleList(list.id)}
                            >
                                <span>{list.name}</span>
                                {list.isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </div>
                            
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => setAddingAssetTo(list.id)}
                                    className="hover:text-primary"
                                    title="Add Asset"
                                >
                                    <Plus size={14} />
                                </button>
                                {!list.isSystem && (
                                    <button 
                                        onClick={() => handleDeleteList(list.id)}
                                        className="hover:text-red-500"
                                        title="Delete List"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Add Asset Input */}
                        {addingAssetTo === list.id && (
                            <div className="mb-2 flex items-center gap-2 bg-slate-900 p-1.5 rounded border border-slate-700">
                                <Search size={14} className="text-slate-500" />
                                <input 
                                    autoFocus
                                    type="text"
                                    className="bg-transparent border-none text-xs text-white focus:outline-none w-full"
                                    placeholder="Ticker (e.g. AAPL)"
                                    value={newAssetTicker}
                                    onChange={(e) => setNewAssetTicker(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleAddAsset(list.id);
                                        if (e.key === 'Escape') setAddingAssetTo(null);
                                    }}
                                    onBlur={() => setTimeout(() => setAddingAssetTo(null), 200)}
                                />
                            </div>
                        )}

                        {/* Items */}
                        {list.isExpanded && (
                            <div className="space-y-0.5">
                                {list.items.length === 0 ? (
                                    <div className="text-xs text-slate-600 italic py-2 text-center border-b border-slate-900 border-dashed">
                                        Drop items here
                                    </div>
                                ) : (
                                    list.items.map((ticker, index) => {
                                        const data = getMockAssetData(ticker);
                                        const isBeingDragged = draggedItem?.listId === list.id && draggedItem?.index === index;
                                        
                                        return (
                                            <div
                                                key={`${list.id}-${ticker}`}
                                                draggable
                                                onDragStart={(e) => {
                                                    // Stop propagation to prevent list container from also catching drag start (if relevant)
                                                    e.stopPropagation();
                                                    onDragStart(e, list.id, index);
                                                }}
                                                onDragOver={onDragOver}
                                                onDrop={(e) => {
                                                    e.stopPropagation(); // Handle drop here, don't bubble to list container
                                                    onDrop(e, list.id, index);
                                                }}
                                                className={`flex items-center gap-1 group/item transition-opacity duration-200 ${isBeingDragged ? 'opacity-30' : 'opacity-100'}`}
                                            >
                                                {/* Draggable Zone Handle */}
                                                <div className="text-slate-700 cursor-grab hover:text-slate-400 opacity-0 group-hover/item:opacity-100 -ml-1.5 p-0.5 transition-opacity">
                                                    <GripVertical size={14} />
                                                </div>
                                                
                                                <div className="flex-1 min-w-0">
                                                    <SectorItem 
                                                        name={data.name} 
                                                        change={data.change} 
                                                        trend={data.trend} 
                                                        sparkline={data.sparkline}
                                                        onRemove={() => handleRemoveAsset(list.id, ticker)}
                                                        onClick={() => onSelectAsset && onSelectAsset(ticker)}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                {/* Drop zone at the bottom of list for appending (optional, but list header handles 'add to list') */}
                            </div>
                        )}
                    </div>
                ))}

                {/* Create List Input */}
                {isCreating ? (
                    <div className="mt-4 bg-slate-900 p-2 rounded border border-slate-700">
                         <input 
                            autoFocus
                            type="text"
                            className="bg-transparent border-none text-sm text-white focus:outline-none w-full placeholder-slate-500"
                            placeholder="List Name"
                            value={newListName}
                            onChange={(e) => setNewListName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCreateList();
                                if (e.key === 'Escape') setIsCreating(false);
                            }}
                            onBlur={() => !newListName && setIsCreating(false)}
                        />
                    </div>
                ) : (
                    <div className="mt-8 pt-6 border-t border-slate-800 flex justify-center">
                        <button 
                            onClick={() => setIsCreating(true)}
                            className="flex items-center gap-2 text-primary hover:text-blue-400 text-sm font-medium transition-colors"
                        >
                            <ListPlus size={16} /> Create watchlist
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};