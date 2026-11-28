import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ModalForm, PageContainer, ProFormSelect, ProFormText, ProTable } from '@ant-design/pro-components';
import { history, useAccess } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import { useRef, useState } from 'react';
import {
  createCompany,
  deleteCompany,
  listCompanies,
  updateCompany,
  userOptions,
  type Company,
} from '@/services/api';

export default function CompanyPage() {
  const actionRef = useRef<ActionType>();
  const { isAdmin } = useAccess();
  const { message } = App.useApp();
  const [editing, setEditing] = useState<Company | null>(null);
  const [open, setOpen] = useState(false);

  const loadUserOptions = async () => (await userOptions()).data;

  const columns: ProColumns<Company>[] = [
    { title: '公司编号', dataIndex: 'company_no', copyable: true },
    { title: '公司名字', dataIndex: 'name' },
    {
      title: '所属用户',
      dataIndex: 'user_id',
      hideInSearch: !isAdmin,
      hideInTable: !isAdmin,
      valueType: 'select',
      request: isAdmin ? loadUserOptions : undefined,
      fieldProps: { showSearch: true },
      render: (_, r) => (r.user ? `${r.user.name || r.user.username} (${r.user.username})` : '-'),
    },
    { title: '联系人', dataIndex: 'contact' },
    { title: '联系方式', dataIndex: 'contact_phone' },
    { title: '创建时间', dataIndex: 'created_at', valueType: 'dateTime', search: false },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => [
        <a key="apps" onClick={() => history.push(`/applications?company_id=${record.id}`)}>
          应用
        </a>,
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
            title="确定删除该公司？（公司下有应用时不能删除）"
            onConfirm={async () => {
              await deleteCompany(record.id);
              message.success('已删除');
              actionRef.current?.reload();
            }}
          >
            <a style={{ color: '#ff4d4f' }}>删除</a>
          </Popconfirm>
        ),
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<Company>
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        request={async (params) => {
          const res = await listCompanies(params);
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
                  新建公司
                </Button>,
              ]
            : []
        }
      />
      {isAdmin && (
        <ModalForm<Partial<Company>>
          title={editing ? `编辑公司（${editing.company_no}）` : '新建公司'}
          open={open}
          width={520}
          modalProps={{ destroyOnHidden: true, onCancel: () => setOpen(false) }}
          initialValues={editing ?? undefined}
          onFinish={async (values) => {
            if (editing) {
              await updateCompany(editing.id, values);
              message.success('已保存');
            } else {
              const res = await createCompany(values);
              message.success(`已创建，公司编号 ${res.data.company_no}`);
            }
            setOpen(false);
            actionRef.current?.reload();
            return true;
          }}
        >
          <ProFormText name="name" label="公司名字" rules={[{ required: true, message: '请输入公司名字' }]} />
          <ProFormSelect
            name="user_id"
            label="所属用户"
            showSearch
            request={loadUserOptions}
            rules={[{ required: true, message: '请选择所属用户' }]}
          />
          <ProFormText name="contact" label="联系人" fieldProps={{ maxLength: 50 }} />
          <ProFormText name="contact_phone" label="联系方式" fieldProps={{ maxLength: 50 }} />
          <ProFormText.Password
            name="ks_secret"
            label="快手 secret"
            fieldProps={{ maxLength: 200, autoComplete: 'new-password' }}
          />
          <ProFormText.Password
            name="dy_secret"
            label="抖音 secret"
            fieldProps={{ maxLength: 200, autoComplete: 'new-password' }}
          />
        </ModalForm>
      )}
    </PageContainer>
  );
}
