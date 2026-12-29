import {
  Clapperboard,
  Edit3,
  Hash,
  Plus,
  Search,
  Trash2,
  Upload,
  Loader2,
  User,
  Users,
  X,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Avatar } from "../../../components/ui/Avatar";
import { CountryCombobox } from "../../../components/ui/CountryCombobox";
import { ImageCropModal } from "../../../components/ui/ImageCropModal";
import { useToast } from "../../../components/feedback";
import { getErrorPresentation } from "../../../api/errorMessages";
import { adminActorService } from "../../actors/services/adminActorService";
import type { ActorItem } from "../../actors/types/actor.types";
import type { MovieActorAssignment } from "../types/movie.types";

interface MovieActorManagerProps {
  value: MovieActorAssignment[];
  onChange: (actors: MovieActorAssignment[]) => void;
}

export const MovieActorManager: React.FC<MovieActorManagerProps> = ({
  value,
  onChange,
}) => {
  const toast = useToast();
  const quickAvatarInputRef = useRef<HTMLInputElement>(null);
  const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);

  const [actorsList, setActorsList] = useState<ActorItem[]>([]);
  const [createdActors, setCreatedActors] = useState<ActorItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoadingActors, setIsLoadingActors] = useState(false);

  const [selectedActorId, setSelectedActorId] = useState("");
  const [newCharacterName, setNewCharacterName] = useState("");

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editCharacterName, setEditCharacterName] = useState("");
  const [editOrderIndex, setEditOrderIndex] = useState(1);

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [newActorName, setNewActorName] = useState("");
  const [newActorOriginalName, setNewActorOriginalName] = useState("");
  const [newActorNationality, setNewActorNationality] = useState("Việt Nam");
  const [newActorBirthDate, setNewActorBirthDate] = useState("");
  const [newActorBio, setNewActorBio] = useState("");
  const [newActorAvatarUrl, setNewActorAvatarUrl] = useState("");
  const [newActorCharacterName, setNewActorCharacterName] = useState("");
  const [quickActorErrors, setQuickActorErrors] = useState<
    Record<string, string>
  >({});
  const [isUploadingQuickAvatar, setIsUploadingQuickAvatar] = useState(false);
  const [quickAvatarCropFile, setQuickAvatarCropFile] = useState<File | null>(
    null,
  );
  const [isQuickAvatarCropOpen, setIsQuickAvatarCropOpen] = useState(false);
  const [isSubmittingQuickActor, setIsSubmittingQuickActor] = useState(false);

  const handleCancelQuickActor = () => {
    if (isSubmittingQuickActor || isUploadingQuickAvatar) return;
    setIsQuickAddOpen(false);
    setNewActorName("");
    setNewActorOriginalName("");
    setNewActorNationality("Việt Nam");
    setNewActorBirthDate("");
    setNewActorBio("");
    setNewActorAvatarUrl("");
    setNewActorCharacterName("");
    setQuickActorErrors({});
    setQuickAvatarCropFile(null);
    setIsQuickAvatarCropOpen(false);
    if (quickAvatarInputRef.current) quickAvatarInputRef.current.value = "";
  };

  useEffect(() => {
    let isMounted = true;
    const fetchActors = async () => {
      setIsLoadingActors(true);
      try {
        const res = await adminActorService.getActors({
          limit: 100,
          search: searchTerm.trim() || undefined,
        });
        if (isMounted) {
          setActorsList(res.items || []);
        }
      } catch {
        if (isMounted) setActorsList([]);
      } finally {
        if (isMounted) setIsLoadingActors(false);
      }
    };

    fetchActors();
    return () => {
      isMounted = false;
    };
  }, [searchTerm]);

  // Map id -> ActorItem để hiển thị tên, avatar, quốc tịch
  const actorMap = React.useMemo(() => {
    const map = new Map<string, ActorItem>();
    actorsList.forEach((a) => map.set(a.id, a));
    createdActors.forEach((a) => map.set(a.id, a));
    return map;
  }, [actorsList, createdActors]);

  // Thêm diễn viên vào danh sách phim
  const handleAddActorToMovie = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedActorId) return;
    if (value.some((a) => a.actorId === selectedActorId)) return;

    const newAssignment: MovieActorAssignment = {
      actorId: selectedActorId,
      characterName: newCharacterName.trim(),
      orderIndex: value.length + 1,
    };
    onChange([...value, newAssignment]);
    setSelectedActorId("");
    setNewCharacterName("");
  };

  // Mở dialog sửa vai diễn
  const handleOpenEditModal = (index: number) => {
    const assignment = value[index];
    if (!assignment) return;
    setEditingIndex(index);
    setEditCharacterName(assignment.characterName || "");
    setEditOrderIndex(assignment.orderIndex || index + 1);
  };

  // Lưu chỉnh sửa vai diễn & thứ tự
  const handleSaveEdit = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (editingIndex === null || !value[editingIndex]) return;

    const updated = [...value];
    updated[editingIndex] = {
      ...updated[editingIndex],
      characterName: editCharacterName.trim(),
      orderIndex: Number(editOrderIndex) || 1,
    };
    onChange(updated);
    setEditingIndex(null);
  };

  const handleRemoveActor = (index: number) => {
    const updated = value.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleQuickAvatarSelect = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) return;
    if (!image.type.startsWith("image/")) {
      toast.warning("Vui lòng chọn tệp hình ảnh (.jpg, .png, .webp...).");
      return;
    }
    if (image.size > 5 * 1024 * 1024) {
      toast.warning("Kích thước ảnh tối đa là 5 MB.");
      return;
    }
    setQuickAvatarCropFile(image);
    setIsQuickAvatarCropOpen(true);
  };

  const handleQuickAvatarCrop = async (image: File) => {
    setIsUploadingQuickAvatar(true);
    try {
      const uploaded = await adminActorService.uploadAvatar(image);
      const url = uploaded.previewUrl || uploaded.objectKey;
      if (!url) throw new Error("Không nhận được URL ảnh từ máy chủ.");
      setNewActorAvatarUrl(url);
      toast.success("Đã tải ảnh đại diện diễn viên.");
    } finally {
      setIsUploadingQuickAvatar(false);
    }
  };

  // Thêm nhanh diễn viên mới
  const handleCreateQuickActor = async (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isSubmittingQuickActor || isUploadingQuickAvatar) return;
    if (!newActorName.trim()) {
      setQuickActorErrors({ name: "Tên diễn viên không được để trống." });
      return;
    }

    setQuickActorErrors({});
    setIsSubmittingQuickActor(true);
    try {
      const created = await adminActorService.createActor({
        name: newActorName.trim(),
        originalName: newActorOriginalName.trim() || undefined,
        nationality: newActorNationality.trim() || undefined,
        birthDate: newActorBirthDate || undefined,
        bio: newActorBio.trim() || undefined,
        avatarUrl: newActorAvatarUrl || undefined,
      });
      setActorsList((prev) => [created, ...prev]);
      setCreatedActors((prev) => [created, ...prev]);
      const newAssignment: MovieActorAssignment = {
        actorId: created.id,
        characterName: newActorCharacterName.trim(),
        orderIndex: value.length + 1,
      };
      onChange([...value, newAssignment]);
      setIsQuickAddOpen(false);
      setNewActorName("");
      setNewActorOriginalName("");
      setNewActorNationality("Việt Nam");
      setNewActorBirthDate("");
      setNewActorBio("");
      setNewActorAvatarUrl("");
      setNewActorCharacterName("");
      toast.success(`Đã tạo diễn viên "${created.name}" và gắn vào phim.`);
    } catch (error) {
      const presentation = getErrorPresentation(error);
      setQuickActorErrors(presentation.fields);
      if (Object.keys(presentation.fields).length === 0) {
        toast.error(presentation.message || "Không thể tạo diễn viên.");
      }
    } finally {
      setIsSubmittingQuickActor(false);
    }
  };

  const currentEditingAssignment =
    editingIndex !== null ? value[editingIndex] : null;
  const currentEditingActor = currentEditingAssignment
    ? actorMap.get(currentEditingAssignment.actorId)
    : null;

  return (
    <>
      {/* ============================================================== */}
      {/* 1. KHU VỰC TÓM TẮT TRONG FORM CHÍNH (SIÊU GỌN GÀNG, KHÔNG DÀI) */}
      {/* ============================================================== */}
      <div className="space-y-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-500" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Diễn viên & Vai diễn ({value.length})
            </h4>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsManagerModalOpen(true)}
            className="h-7 text-xs gap-1.5 font-medium border-cyan-500/30 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 cursor-pointer"
          >
            <Clapperboard className="w-3.5 h-3.5 text-cyan-500" />
            <span>Quản lý danh sách diễn viên ({value.length})</span>
          </Button>
        </div>

        {/* Danh sách thẻ Chip/Pill tóm tắt */}
        {value.length === 0 ? (
          <div
            onClick={() => setIsManagerModalOpen(true)}
            className="py-2.5 px-3 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:border-cyan-400/50 transition-colors cursor-pointer text-center"
          >
            Chưa có thông tin diễn viên nào
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {value.map((item, index) => {
              const actor = actorMap.get(item.actorId);
              return (
                <div
                  key={item.actorId}
                  className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200"
                >
                  <Avatar
                    src={actor?.avatarUrl}
                    name={actor?.name}
                    size="xs"
                    shape="circle"
                  />

                  <span className="font-medium">
                    {actor?.name || "Diễn viên #" + item.actorId.slice(0, 5)}
                  </span>
                  {item.characterName && (
                    <span className="text-[11px] text-cyan-600 dark:text-cyan-400">
                      ({item.characterName})
                    </span>
                  )}
                  <span className="text-[10px] font-semibold text-slate-400 bg-slate-200/60 dark:bg-slate-700/60 px-1 rounded">
                    #{item.orderIndex || index + 1}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveActor(index);
                    }}
                    className="p-0.5 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors ml-0.5 cursor-pointer"
                    title="Gỡ khỏi phim"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. MODAL CHUYÊN BIỆT: QUẢN LÝ DÀN DIỄN VIÊN & VAI DIỄN         */}
      {/* ============================================================== */}
      {isManagerModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setIsManagerModalOpen(false)}
          />

          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                  <Clapperboard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Quản lý diễn viên & Vai diễn
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Quản lý diễn viên, vai diễn trong phim ({value.length} diễn
                    viên)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsManagerModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Box Thêm diễn viên vào phim */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Thêm diễn viên vào phim
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
                    className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tạo hồ sơ diễn viên mới</span>
                  </button>
                </div>

                {/* Subform Tạo nhanh nếu cần */}
                {isQuickAddOpen && (
                  <div
                    className="space-y-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 animate-in fade-in"
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        event.target instanceof HTMLInputElement
                      ) {
                        event.preventDefault();
                        event.stopPropagation();
                        void handleCreateQuickActor();
                      }
                    }}
                  >
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      Hồ sơ diễn viên mới
                    </p>
                    <div className="flex flex-col items-center gap-2">
                      <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900/50">
                        {newActorAvatarUrl ? (
                          <Avatar
                            src={newActorAvatarUrl}
                            name={newActorName}
                            size="2xl"
                            shape="circle"
                            className="h-full w-full border-none"
                          />
                        ) : isUploadingQuickAvatar ? (
                          <Loader2
                            size={24}
                            className="animate-spin text-cyan-500"
                          />
                        ) : (
                          <User size={28} className="text-slate-400" />
                        )}
                        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-slate-950/75 py-1">
                          <button
                            type="button"
                            aria-label={
                              newActorAvatarUrl
                                ? "Đổi ảnh diễn viên"
                                : "Tải ảnh diễn viên"
                            }
                            title={newActorAvatarUrl ? "Đổi ảnh" : "Tải ảnh"}
                            disabled={
                              isUploadingQuickAvatar || isSubmittingQuickActor
                            }
                            onClick={() => quickAvatarInputRef.current?.click()}
                            className="rounded-full p-1.5 text-white hover:bg-cyan-600 disabled:opacity-50"
                          >
                            <Upload size={15} />
                          </button>
                          {newActorAvatarUrl && (
                            <button
                              type="button"
                              aria-label="Xóa ảnh diễn viên"
                              title="Xóa ảnh"
                              disabled={
                                isUploadingQuickAvatar || isSubmittingQuickActor
                              }
                              onClick={() => setNewActorAvatarUrl("")}
                              className="rounded-full p-1.5 text-white hover:bg-rose-600 disabled:opacity-50"
                            >
                              <X size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        ref={quickAvatarInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleQuickAvatarSelect}
                        disabled={
                          isUploadingQuickAvatar || isSubmittingQuickActor
                        }
                        className="hidden"
                      />
                      <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                        Ảnh đại diện 1:1 · tối đa 5 MB · cắt về 512×512 px
                      </p>
                      {quickActorErrors.avatarUrl && (
                        <p role="alert" className="text-xs text-rose-500">
                          {quickActorErrors.avatarUrl}
                        </p>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        name="name"
                        label="Tên diễn viên"
                        required
                        placeholder="Ví dụ: Trấn Thành"
                        value={newActorName}
                        onChange={(event) =>
                          setNewActorName(event.target.value)
                        }
                        error={quickActorErrors.name}
                        disabled={
                          isSubmittingQuickActor || isUploadingQuickAvatar
                        }
                      />
                      <Input
                        name="originalName"
                        label="Tên gốc / Nghệ danh"
                        placeholder="Ví dụ: Huỳnh Trấn Thành"
                        value={newActorOriginalName}
                        onChange={(event) =>
                          setNewActorOriginalName(event.target.value)
                        }
                        error={quickActorErrors.originalName}
                        disabled={
                          isSubmittingQuickActor || isUploadingQuickAvatar
                        }
                      />
                      <CountryCombobox
                        label="Quốc tịch"
                        placeholder="Chọn quốc tịch"
                        value={newActorNationality}
                        onChange={setNewActorNationality}
                        error={quickActorErrors.nationality}
                        disabled={
                          isSubmittingQuickActor || isUploadingQuickAvatar
                        }
                      />
                      <Input
                        name="birthDate"
                        type="date"
                        label="Ngày sinh"
                        value={newActorBirthDate}
                        onChange={(event) =>
                          setNewActorBirthDate(event.target.value)
                        }
                        error={quickActorErrors.birthDate}
                        disabled={
                          isSubmittingQuickActor || isUploadingQuickAvatar
                        }
                      />
                      <div className="sm:col-span-2">
                        <Input
                          name="bio"
                          as="textarea"
                          label="Tiểu sử / Giới thiệu tóm tắt"
                          rows={3}
                          maxLength={500}
                          showCharCount
                          placeholder="Giới thiệu sự nghiệp, giải thưởng, phong cách diễn xuất..."
                          value={newActorBio}
                          onChange={(event) =>
                            setNewActorBio(event.target.value)
                          }
                          error={quickActorErrors.bio}
                          disabled={
                            isSubmittingQuickActor || isUploadingQuickAvatar
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Input
                          label="Vai diễn"
                          placeholder="Ví dụ: Tony Stark"
                          value={newActorCharacterName}
                          onChange={(event) =>
                            setNewActorCharacterName(event.target.value)
                          }
                          disabled={
                            isSubmittingQuickActor || isUploadingQuickAvatar
                          }
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleCancelQuickActor}
                        disabled={isSubmittingQuickActor || isUploadingQuickAvatar}
                      >
                        Hủy
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => void handleCreateQuickActor()}
                        disabled={
                          isSubmittingQuickActor || isUploadingQuickAvatar
                        }
                        isLoading={isSubmittingQuickActor}
                      >
                        Tạo và thêm vào phim
                      </Button>
                    </div>
                  </div>
                )}

                {/* Các ô gán diễn viên */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-6 relative flex gap-1.5">
                    <select
                      value={selectedActorId}
                      onChange={(e) => setSelectedActorId(e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
                    >
                      <option value="">
                        {isLoadingActors
                          ? "Đang tải danh sách diễn viên..."
                          : "-- Chọn diễn viên cần gán --"}
                      </option>
                      {actorsList
                        .filter(
                          (a) => !value.some((item) => item.actorId === a.id),
                        )
                        .map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}{" "}
                            {a.originalName ? `(${a.originalName})` : ""}{" "}
                            {a.nationality ? `[${a.nationality}]` : ""}
                          </option>
                        ))}
                    </select>

                    <div className="relative w-28 shrink-0">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Tìm lọc..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-9 pl-7 pr-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      placeholder="Tên vai diễn (VD: Tony Stark)..."
                      value={newCharacterName}
                      onChange={(e) => setNewCharacterName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddActorToMovie();
                        }
                      }}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => handleAddActorToMovie()}
                      disabled={!selectedActorId}
                      className="w-full h-9 text-xs font-semibold gap-1 justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Danh sách diễn viên đã gán */}
              {value.length === 0 ? (
                <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20">
                  <User className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Phim này chưa có diễn viên nào
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Hãy chọn diễn viên từ thanh phía trên để thêm vào dàn cast.
                  </p>
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900/40">
                  {/* Header cột */}
                  <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-slate-100/70 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <div className="col-span-5">Diễn viên</div>
                    <div className="col-span-4">Vai diễn trong phim</div>
                    <div className="col-span-1 text-center">Thứ tự</div>
                    <div className="col-span-2 text-right">Thao tác</div>
                  </div>

                  {/* Danh sách các dòng */}
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-72 overflow-y-auto">
                    {value.map((assignment, index) => {
                      const actor = actorMap.get(assignment.actorId);
                      return (
                        <div
                          key={assignment.actorId}
                          className="grid grid-cols-12 gap-2 items-center px-4 py-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors text-xs"
                        >
                          {/* Diễn viên */}
                          <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                            <Avatar
                              src={actor?.avatarUrl}
                              name={actor?.name}
                              size="sm"
                              shape="circle"
                            />
                            <div className="min-w-0">
                              <div
                                className="font-semibold text-slate-800 dark:text-slate-200 truncate"
                                title={actor?.name}
                              >
                                {actor?.name ||
                                  "Diễn viên #" +
                                    assignment.actorId.slice(0, 6)}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {actor?.nationality ||
                                  "Chưa cập nhật quốc tịch"}
                                {actor?.originalName
                                  ? ` • ${actor.originalName}`
                                  : ""}
                              </div>
                            </div>
                          </div>

                          {/* Vai diễn */}
                          <div className="col-span-4 min-w-0">
                            {assignment.characterName ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-500/20 truncate max-w-full">
                                <Clapperboard className="w-3 h-3 text-cyan-500 shrink-0" />
                                <span className="truncate">
                                  {assignment.characterName}
                                </span>
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400 italic">
                                Chưa đặt tên vai
                              </span>
                            )}
                          </div>

                          {/* Thứ tự */}
                          <div className="col-span-1 text-center">
                            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              #{assignment.orderIndex || index + 1}
                            </span>
                          </div>

                          {/* Thao tác trực tiếp (Sửa & Xóa) */}
                          <div className="col-span-2 flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(index)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 transition-colors cursor-pointer"
                              title="Sửa vai diễn & thứ tự"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveActor(index)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                              title="Xóa khỏi phim"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Tổng cộng:{" "}
                <strong className="text-slate-800 dark:text-slate-200">
                  {value.length}
                </strong>{" "}
                diễn viên
              </span>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setIsManagerModalOpen(false)}
                className="cursor-pointer"
              >
                Hoàn tất & Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. DIALOG CON: CẬP NHẬT VAI DIỄN & THỨ TỰ CHO 1 DIỄN VIÊN      */}
      {/* ============================================================== */}
      {editingIndex !== null && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="fixed inset-0"
            onClick={() => setEditingIndex(null)}
          />

          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60">
              <div className="flex items-center gap-2.5">
                <Avatar
                  src={currentEditingActor?.avatarUrl}
                  name={currentEditingActor?.name}
                  size="sm"
                  shape="circle"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Cập nhật vai diễn trong phim
                  </h3>
                  <p className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium">
                    {currentEditingActor?.name || "Diễn viên"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingIndex(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Clapperboard className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Tên nhân vật / Vai diễn trong phim</span>
                </label>
                <input
                  type="text"
                  placeholder="VD: Tony Stark, Peter Parker, Điệp viên 007..."
                  value={editCharacterName}
                  onChange={(e) => setEditCharacterName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSaveEdit();
                    }
                  }}
                  autoFocus
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <p className="text-[11px] text-slate-400">
                  Tên nhân vật mà diễn viên này hóa thân và xuất hiện trong bộ
                  phim.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Hash className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Thứ tự ưu tiên hiển thị (1 - 99)</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={editOrderIndex}
                  onChange={(e) =>
                    setEditOrderIndex(parseInt(e.target.value, 10) || 1)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSaveEdit();
                    }
                  }}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <p className="text-[11px] text-slate-400">
                  Số nhỏ hơn sẽ đứng trước (Ví dụ: 1 là vai chính xuất hiện đầu
                  dàn cast).
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingIndex(null)}
                  className="cursor-pointer"
                >
                  Hủy bỏ
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSaveEdit}
                  className="cursor-pointer"
                >
                  Lưu thay đổi
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ImageCropModal
        isOpen={isQuickAvatarCropOpen}
        onClose={() => {
          setIsQuickAvatarCropOpen(false);
          setQuickAvatarCropFile(null);
        }}
        imageFile={quickAvatarCropFile}
        shape="circle"
        aspectRatio={1}
        aspectRatioLabel="1:1 (Tròn)"
        title="Cắt ảnh đại diện diễn viên"
        description="Kéo, phóng to hoặc xoay ảnh để căn chỉnh chân dung."
        outputWidth={512}
        outputHeight={512}
        onCropComplete={handleQuickAvatarCrop}
        isSubmitting={isUploadingQuickAvatar}
        overlayClassName="z-[80]"
      />
    </>
  );
};
