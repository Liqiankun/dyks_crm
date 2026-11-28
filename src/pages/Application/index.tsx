import { PlusOutlined } from "@ant-design/icons";
import type { ActionType, ProColumns } from "@ant-design/pro-components";
import {
  ModalForm,
  PageContainer,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from "@ant-design/pro-components";
import { useAccess, useSearchParams } from "@umijs/max";
import { App, Button, Popconfirm } from "antd";
import { useRef, useState } from "react";
import { APP_TYPE_ENUM, APP_TYPE_OPTIONS } from "@/constants";
import {
  companyOptions,
  createApplication,
  deleteApplication,
  listApplications,
  updateApplication,
  userOptions,
  type Application,
} from "@/services/api";

export default function ApplicationPage() {
  const actionRef = useRef<ActionType>();
  const { isAdmin } = useAccess();
  const { message } = App.useApp();
  const [searchParams] = useSearchParams();
  const [editing, setEditing] = useState<Application | null>(null);
  const [open, setOpen] = useState(false);

  const loadCompanyOptions = async () => (await companyOptions()).data;
  const loadUserOptions = async () => (await userOptions()).data;

  const columns: ProColumns<Application>[] = [
    {
      title: "应用名字",
      dataIndex: "name",
    },
    { title: "平台", dataIndex: "type", valueEnum: APP_TYPE_ENUM },
    { title: "app_id", dataIndex: "app_id", copyable: true },
    {
      title: "app_secret",
      dataIndex: "app_secret",
      valueType: "password",
      search: false,
      hideInTable: !isAdmin,
    },
    {
      title: "所属公司",
      dataIndex: "company_id",
      valueType: "select",
      request: loadCompanyOptions,
      // 搜索表单里排第一个（order 越大越靠前）
      order: 10,
      fieldProps: { showSearch: true, optionFilterProp: "label", allowClear: true },
      render: (_, r) =>
        r.company ? `${r.company.name} (${r.company.company_no})` : "-",
    },
    {
      title: "所属用户",
      dataIndex: "user_id",
      hideInSearch: !isAdmin,
      hideInTable: !isAdmin,
      valueType: "select",
      request: isAdmin ? loadUserOptions : undefined,
      fieldProps: { showSearch: true },
      render: (_, r) =>
        r.company?.user ? r.company.user.name || r.company.user.username : "-",
    },
    { title: "备注", dataIndex: "remark", search: false, ellipsis: true },
    {
      title: "创建时间",
      dataIndex: "created_at",
      valueType: "dateTime",
      search: false,
    },
    {
      title: "操作",
      valueType: "option",
      render: (_, record) => [
        isAdmin && (
          <a
            key="edit"
            onClick={() => {
              setEditing(record);
              setOpen(true);
            }}
          >
            编辑
          </a>
        ),
        isAdmin && (
          <Popconfirm
            key="delete"
            title="确定删除该应用？"
            onConfirm={async () => {
              await deleteApplication(record.id);
              message.success("已删除");
              actionRef.current?.reload();
            }}
          >
            <a style={{ color: "#ff4d4f" }}>删除</a>
          </Popconfirm>
        ),
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<Application>
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        search={{ defaultCollapsed: false }}
        form={{
          initialValues: {
            company_id: searchParams.get("company_id") || undefined,
          },
        }}
        request={async (params) => {
          const res = await listApplications(params);
          return { data: res.data.list, total: res.data.total, success: true };
        }}
        toolBarRender={() =>
          isAdmin
            ? [
                <Button
                  key="create"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => {
                    setEditing(null);
                    setOpen(true);
                  }}
                >
                  新建应用
                </Button>,
              ]
            : []
        }
      />
      {isAdmin && (
        <ModalForm<Partial<Application>>
          title={editing ? "编辑应用" : "新建应用"}
          open={open}
          width={520}
          modalProps={{ destroyOnHidden: true, onCancel: () => setOpen(false) }}
          initialValues={
            editing ?? {
              type: 1,
              company_id: searchParams.get("company_id") || undefined,
            }
          }
          onFinish={async (values) => {
            if (editing) {
              await updateApplication(editing.id, values);
              message.success("已保存");
            } else {
              await createApplication(values);
              message.success("已创建");
            }
            setOpen(false);
            actionRef.current?.reload();
            return true;
          }}
        >
          <ProFormText
            name="name"
            label="应用名字"
            rules={[{ required: true, message: "请输入应用名字" }]}
          />
          <ProFormSelect
            name="type"
            label="平台类型"
            options={APP_TYPE_OPTIONS}
            rules={[{ required: true, message: "请选择平台" }]}
          />
          <ProFormText
            name="app_id"
            label="app_id"
            rules={[{ required: true, message: "请输入 app_id" }]}
          />
          <ProFormText.Password
            name="app_secret"
            label="app_secret"
            fieldProps={{ autoComplete: "new-password" }}
            rules={[{ required: true, message: "请输入 app_secret" }]}
          />
          <ProFormSelect
            name="company_id"
            label="所属公司"
            showSearch
            request={loadCompanyOptions}
            rules={[{ required: true, message: "请选择所属公司" }]}
          />
          <ProFormTextArea name="remark" label="备注" />
        </ModalForm>
      )}
    </PageContainer>
  );
}
