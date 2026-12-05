package com.sparetrack;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

// All SQL for components lives here
@Repository
public class ComponentRepository {

    private final JdbcClient jdbc;

    public ComponentRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<LabComponent> findAll() {
        return jdbc.sql("SELECT id, name, total_qty, available_qty FROM components ORDER BY name")
                .query(LabComponent.class)
                .list();
    }

    public LabComponent add(String name, int quantity) {
        String sql = """
                INSERT INTO components (name, total_qty, available_qty)
                VALUES (:name, :quantity, :quantity)
                RETURNING id, name, total_qty, available_qty
                """;
        return jdbc.sql(sql)
                .param("name", name)
                .param("quantity", quantity)
                .query(LabComponent.class)
                .single();
    }
}
