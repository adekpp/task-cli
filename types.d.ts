type Task = {
    id: string;
    description: string;
    status: "todo" | "done";
    createdAt: Date;
    updatedAt: Date;
    notifyAt?: string;
}
